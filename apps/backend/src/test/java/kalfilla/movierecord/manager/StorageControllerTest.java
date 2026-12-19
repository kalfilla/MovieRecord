package kalfilla.movierecord.manager;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;

class StorageControllerTest {
  @TempDir Path temp;
  private final ManagerIdentity identity = mock(ManagerIdentity.class);
  private final ObjectMapper json = new ObjectMapper();

  private StorageController from(String text) throws Exception {
    Path file = temp.resolve("fixture.json");
    Files.writeString(file, text);
    return new StorageController(identity, json, file.toString());
  }

  @Test
  void browsesSyntheticWindowsAndUncPathsWithoutMountingThem() throws Exception {
    var controller =
        from(
            "[\"Z:\\\\Films\\\\Demo.mkv\",\"\\\\\\\\n"
                + "onexistent-host\\\\share\\\\Series\\\\Demo.mp4\"]");
    var roots = controller.roots("token");
    assertTrue(roots.available());
    assertEquals(2, roots.roots().size());
    assertTrue(roots.roots().stream().allMatch(root -> root.label().startsWith("Source ")));
    var names =
        roots.roots().stream()
            .flatMap(root -> controller.entries("token", root.id(), "").entries().stream())
            .map(StorageController.Entry::name)
            .toList();
    assertTrue(names.containsAll(java.util.List.of("Films", "Series")));
    var windows =
        roots.roots().stream()
            .filter(
                root ->
                    controller.entries("token", root.id(), "").entries().stream()
                        .anyMatch(e -> e.name().equals("Films")))
            .findFirst()
            .orElseThrow();
    assertEquals(
        "Demo.mkv", controller.entries("token", windows.id(), "Films").entries().getFirst().name());
    verify(identity, atLeastOnce()).requireCatalogAdmin("token");
  }

  @Test
  void invalidAndMissingFixturesAreUnavailable() throws Exception {
    assertFalse(from("not json").roots("token").available());
    assertFalse(from("[1]").roots("token").available());
    assertFalse(
        new StorageController(identity, json, temp.resolve("missing").toString())
            .roots("token")
            .available());
    assertTrue(from("[]").roots("token").available());
  }

  @Test
  void rejectsFileDirectoryCollision() throws Exception {
    assertFalse(from("[\"Z:\\\\same\",\"Z:\\\\same\\\\child.mkv\"]").roots("token").available());
  }

  @Test
  void rejectsTraversalAndUnknownRoots() throws Exception {
    var controller = from("[\"Z:\\\\Films\\\\Demo.mkv\"]");
    var root = controller.roots("token").roots().getFirst();
    var error =
        assertThrows(
            ResponseStatusException.class,
            () -> controller.entries("token", root.id(), "../elsewhere"));
    assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
    assertEquals(
        HttpStatus.NOT_FOUND,
        assertThrows(
                ResponseStatusException.class, () -> controller.entries("token", "missing", ""))
            .getStatusCode());
  }

  @Test
  void enforcesAuthorizationForRootsAndEntries() throws Exception {
    var controller = from("[\"Z:\\\\Demo.mkv\"]");
    doThrow(new ResponseStatusException(HttpStatus.FORBIDDEN))
        .when(identity)
        .requireCatalogAdmin("denied");
    assertThrows(ResponseStatusException.class, () -> controller.roots("denied"));
    assertThrows(ResponseStatusException.class, () -> controller.entries("denied", "anything", ""));
  }
}
