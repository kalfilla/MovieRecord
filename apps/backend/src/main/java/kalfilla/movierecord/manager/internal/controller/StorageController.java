package kalfilla.movierecord.manager.internal.controller;

import kalfilla.movierecord.manager.internal.service.ManagerIdentity;
import kalfilla.movierecord.storage.StorageCatalog;
import kalfilla.movierecord.storage.StorageRootsResult;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/manager/storage")
@RequiredArgsConstructor
public final class StorageController {
  private final ManagerIdentity identity;
  private final StorageCatalog catalog;

  @GetMapping("/roots")
  public StorageRootsResponse roots(
      @RequestHeader(value = "Authorization", required = false) String auth) {
    identity.requireCatalogAdmin(auth);
    StorageRootsResult result = catalog.roots();
    return new StorageRootsResponse(result.available(), result.roots(), result.reason());
  }

  @GetMapping("/roots/{id}/entries")
  public StorageEntriesResponse entries(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @PathVariable String id,
      @RequestParam(defaultValue = "") String path) {
    identity.requireCatalogAdmin(auth);
    return new StorageEntriesResponse(catalog.entries(id, path));
  }
}
