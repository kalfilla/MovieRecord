package kalfilla.movierecord.storage.internal.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import kalfilla.movierecord.storage.StorageApiException;
import kalfilla.movierecord.storage.StorageEntry;
import kalfilla.movierecord.storage.StorageRoot;
import kalfilla.movierecord.storage.internal.repository.MockStorageRepository;
import kalfilla.movierecord.storage.internal.repository.MockStorageSnapshot;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.http.HttpStatus;
import tools.jackson.databind.ObjectMapper;

class StorageCatalogServiceTest {
  @TempDir Path temp;
  private final ObjectMapper json = new ObjectMapper();

  private StorageCatalogService serviceFrom(String text) throws Exception {
    Path file = temp.resolve("fixture-" + System.nanoTime() + ".json");
    Files.writeString(file, text);
    return new StorageCatalogService(new MockStorageRepository(json, file.toString()));
  }

  @Test
  void browsesSyntheticWindowsAndUncPathsWithoutMountingThem() throws Exception {
    var service =
        serviceFrom(
            "[\"Z:\\\\Films\\\\Demo.mkv\",\"\\\\\\\\n"
                + "onexistent-host\\\\share\\\\Series\\\\Demo.mp4\"]");
    var roots = service.roots();
    assertTrue(roots.available());
    assertNull(roots.reason());
    assertEquals(2, roots.roots().size());
    assertEquals(
        List.of("Source 1", "Source 2"),
        roots.roots().stream().map(root -> root.label()).toList());
    // Ordered by normalized root key: "//nonexistent-host/share" sorts before "Z:".
    var uncRoot = roots.roots().get(0);
    var windowsRoot = roots.roots().get(1);
    assertEquals(MockStorageSnapshot.sha256Hex("//nonexistent-host/share"), uncRoot.id());
    assertEquals(MockStorageSnapshot.sha256Hex("Z:"), windowsRoot.id());
    assertEquals("Series", service.entries(uncRoot.id(), "").getFirst().name());
    assertEquals("Demo.mkv", service.entries(windowsRoot.id(), "Films").getFirst().name());
  }

  @Test
  void rootIdsAreDeterministicSha256AcrossRepeatedLoadsAndNormalizeDriveCase() throws Exception {
    String fixture =
        "[\"e:\\\\Movies\\\\One.mkv\",\"E:\\\\Movies\\\\Two.mkv\",\"//nas/media/Show/Ep1.mkv\"]";
    var first = serviceFrom(fixture).roots();
    var second = serviceFrom(fixture).roots();
    assertTrue(first.available());
    assertEquals(first.roots(), second.roots());
    assertEquals(2, first.roots().size());
    for (StorageRoot root : first.roots()) {
      assertTrue(root.id().matches("^[0-9a-f]{64}$"), "Expected lowercase 64-char hex SHA-256");
    }
    var movies = first.roots().get(1);
    assertEquals(MockStorageSnapshot.sha256Hex("E:"), movies.id());
    var entries = serviceFrom(fixture).entries(movies.id(), "Movies");
    assertEquals(
        List.of("One.mkv", "Two.mkv"), entries.stream().map(entry -> entry.name()).toList());
  }

  @Test
  void deduplicatesRepeatedFoldersAndSortsEntriesByName() throws Exception {
    var service =
        serviceFrom(
            "[\"E:\\\\Shows\\\\Beta\\\\Ep1.mkv\",\"E:\\\\Shows\\\\Alpha\\\\Ep1.mkv\",\"E:\\\\Shows\\\\Beta\\\\Ep2.mkv\",\"E:\\\\Shows\\\\r"
                + "eadme.txt\"]");
    var root = service.roots().roots().getFirst();
    var entries = service.entries(root.id(), "Shows");
    assertEquals(
        List.of(
            new StorageEntry("Alpha", "Shows/Alpha", "directory"),
            new StorageEntry("Beta", "Shows/Beta", "directory"),
            new StorageEntry("readme.txt", "Shows/readme.txt", "file")),
        entries);
  }

  @Test
  void reportsExplicitReasonCodesForUnavailableAndEmptyFixtures() throws Exception {
    var disabled = new StorageCatalogService(new MockStorageRepository(json, "")).roots();
    assertFalse(disabled.available());
    assertEquals("disabled", disabled.reason());

    var missing =
        new StorageCatalogService(
                new MockStorageRepository(json, temp.resolve("does-not-exist.json").toString()))
            .roots();
    assertFalse(missing.available());
    assertEquals("missing", missing.reason());

    var badJson = serviceFrom("not json").roots();
    assertFalse(badJson.available());
    assertEquals("invalid_json", badJson.reason());

    var nonTextual = serviceFrom("[1]").roots();
    assertFalse(nonTextual.available());
    assertEquals("invalid_json", nonTextual.reason());

    var nonArray = serviceFrom("{\"path\":\"Z:\\\\a.mkv\"}").roots();
    assertFalse(nonArray.available());
    assertEquals("invalid_json", nonArray.reason());

    var empty = serviceFrom("[]").roots();
    assertTrue(empty.available());
    assertNull(empty.reason());
    assertTrue(empty.roots().isEmpty());
  }

  @Test
  void rejectsInvalidPathsAndFileDirectoryCollisions() throws Exception {
    var collision = serviceFrom("[\"Z:\\\\same\",\"Z:\\\\same\\\\child.mkv\"]").roots();
    assertFalse(collision.available());
    assertEquals("invalid_path", collision.reason());

    var traversal = serviceFrom("[\"Z:\\\\Films\\\\..\\\\secret.mkv\"]").roots();
    assertFalse(traversal.available());
    assertEquals("invalid_path", traversal.reason());

    var relative = serviceFrom("[\"Films/Demo.mkv\"]").roots();
    assertFalse(relative.available());
    assertEquals("invalid_path", relative.reason());

    var emptySegment = serviceFrom("[\"Z:\\\\Films\\\\\\\\Demo.mkv\"]").roots();
    assertFalse(emptySegment.available());
    assertEquals("invalid_path", emptySegment.reason());

    var rootOnly = serviceFrom("[\"Z:\\\\\"]").roots();
    assertFalse(rootOnly.available());
    assertEquals("invalid_path", rootOnly.reason());
  }

  @Test
  void rejectsTraversalAndUnknownRootsOrDirectories() throws Exception {
    var service = serviceFrom("[\"Z:\\\\Films\\\\Demo.mkv\"]");
    var root = service.roots().roots().getFirst();
    for (String badPath :
        List.of("../elsewhere", "/Films", "Films/", "Films\\Demo.mkv", "Films/./Demo.mkv")) {
      var error =
          assertThrows(StorageApiException.class, () -> service.entries(root.id(), badPath));
      assertEquals(HttpStatus.BAD_REQUEST, error.status());
      assertEquals("STORAGE_INVALID_PATH", error.code());
    }
    var missingRoot = assertThrows(StorageApiException.class, () -> service.entries("missing", ""));
    assertEquals(HttpStatus.NOT_FOUND, missingRoot.status());
    assertEquals("STORAGE_ROOT_NOT_FOUND", missingRoot.code());
    var missingDir =
        assertThrows(StorageApiException.class, () -> service.entries(root.id(), "NoSuchFolder"));
    assertEquals(HttpStatus.NOT_FOUND, missingDir.status());
    assertEquals("STORAGE_PATH_NOT_FOUND", missingDir.code());
  }

  @Test
  void browsesSchemaV2ObjectsWithFilesArray() throws Exception {
    var service =
        serviceFrom(
            """
            {
              "schemaVersion": 2,
              "files": [
                {"path": "Z:\\\\Films\\\\Demo.mkv", "sizeBytes": 1024},
                {"path": "\\\\\\\\nas\\\\share\\\\Series\\\\Ep1.mkv"}
              ]
            }
            """);
    var roots = service.roots();
    assertTrue(roots.available());
    assertNull(roots.reason());
    assertEquals(2, roots.roots().size());
    var uncRoot = roots.roots().get(0);
    var windowsRoot = roots.roots().get(1);
    assertEquals("Series", service.entries(uncRoot.id(), "").getFirst().name());
    assertEquals("Demo.mkv", service.entries(windowsRoot.id(), "Films").getFirst().name());
  }

  @Test
  void returnsServiceUnavailableWhenEntriesRequestedWhileDisabled() {
    var service = new StorageCatalogService(new MockStorageRepository(json, ""));
    var error = assertThrows(StorageApiException.class, () -> service.entries("any", ""));
    assertEquals(HttpStatus.SERVICE_UNAVAILABLE, error.status());
    assertEquals("STORAGE_UNAVAILABLE", error.code());
  }
}
