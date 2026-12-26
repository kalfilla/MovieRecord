package kalfilla.movierecord.storage.internal.service;

import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import kalfilla.movierecord.storage.StorageApiException;
import kalfilla.movierecord.storage.StorageCatalog;
import kalfilla.movierecord.storage.StorageEntry;
import kalfilla.movierecord.storage.StorageRootsResult;
import kalfilla.movierecord.storage.internal.repository.MockStorageRepository;
import kalfilla.movierecord.storage.internal.repository.MockStorageSnapshot;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

/** Implements {@link StorageCatalog} over the read-only mock storage snapshot. */
@RequiredArgsConstructor
public class StorageCatalogService implements StorageCatalog {
  private final MockStorageRepository repository;

  @Override
  public StorageRootsResult roots() {
    MockStorageSnapshot snapshot = repository.snapshot();
    return new StorageRootsResult(
        snapshot.available(), snapshot.rootSummaries(), snapshot.reason());
  }

  @Override
  public List<StorageEntry> entries(String id, String path) {
    MockStorageSnapshot snapshot = repository.snapshot();
    if (!snapshot.available()) {
      throw new StorageApiException(
          HttpStatus.SERVICE_UNAVAILABLE,
          "STORAGE_UNAVAILABLE",
          "Storage catalog is currently unavailable");
    }
    if (!isValidRelativePath(path)) {
      throw new StorageApiException(
          HttpStatus.BAD_REQUEST, "STORAGE_INVALID_PATH", "Invalid relative storage path");
    }
    List<List<String>> files = snapshot.rootsById().get(id);
    if (files == null) {
      throw new StorageApiException(
          HttpStatus.NOT_FOUND, "STORAGE_ROOT_NOT_FOUND", "Storage root not found");
    }
    List<String> prefix = path.isEmpty() ? List.of() : List.of(path.split("/"));
    Map<String, StorageEntry> found = new TreeMap<>();
    for (List<String> segments : files) {
      if (segments.size() <= prefix.size() || !segments.subList(0, prefix.size()).equals(prefix)) {
        continue;
      }
      String name = segments.get(prefix.size());
      String child = path.isEmpty() ? name : path + "/" + name;
      String type = segments.size() == prefix.size() + 1 ? "file" : "directory";
      found.put(name, new StorageEntry(name, child, type));
    }
    if (!prefix.isEmpty() && found.isEmpty()) {
      throw new StorageApiException(
          HttpStatus.NOT_FOUND, "STORAGE_PATH_NOT_FOUND", "Storage directory not found");
    }
    return List.copyOf(found.values());
  }

  private static boolean isValidRelativePath(String path) {
    if (path.isEmpty()) {
      return true;
    }
    if (path.startsWith("/") || path.endsWith("/") || path.contains("\\")) {
      return false;
    }
    for (String segment : path.split("/", -1)) {
      if (segment.isBlank() || ".".equals(segment) || "..".equals(segment)) {
        return false;
      }
    }
    return true;
  }
}
