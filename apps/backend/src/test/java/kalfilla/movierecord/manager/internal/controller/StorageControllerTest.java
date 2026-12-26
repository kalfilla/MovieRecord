package kalfilla.movierecord.manager.internal.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Map;
import kalfilla.movierecord.manager.ManagerApiException;
import kalfilla.movierecord.manager.internal.service.ManagerIdentity;
import kalfilla.movierecord.storage.StorageCatalog;
import kalfilla.movierecord.storage.StorageEntry;
import kalfilla.movierecord.storage.StorageRoot;
import kalfilla.movierecord.storage.StorageRootsResult;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

class StorageControllerTest {
  private final ManagerIdentity identity = mock(ManagerIdentity.class);
  private final StorageCatalog catalog = mock(StorageCatalog.class);
  private final StorageController controller = new StorageController(identity, catalog);

  @Test
  void mapsRootsAndEntriesAfterCheckingAdminAuthorization() {
    var root = new StorageRoot("abc", "Source 1");
    var entry = new StorageEntry("Demo.mkv", "Films/Demo.mkv", "file");
    when(catalog.roots()).thenReturn(new StorageRootsResult(true, List.of(root), null));
    when(catalog.entries("abc", "Films")).thenReturn(List.of(entry));

    var roots = controller.roots("token");
    assertEquals(new StorageRootsResponse(true, List.of(root), null), roots);

    var entries = controller.entries("token", "abc", "Films");
    assertEquals(new StorageEntriesResponse(List.of(entry)), entries);

    verify(identity, times(2)).requireCatalogAdmin("token");
  }

  @Test
  void enforcesAuthorizationForRootsAndEntries() {
    doThrow(
            new ManagerApiException(
                HttpStatus.FORBIDDEN, "FORBIDDEN", "Catalog administrator role required", Map.of()))
        .when(identity)
        .requireCatalogAdmin("denied");
    assertThrows(ManagerApiException.class, () -> controller.roots("denied"));
    assertThrows(ManagerApiException.class, () -> controller.entries("denied", "anything", ""));
  }
}
