package kalfilla.movierecord.storage;

import java.util.List;

/** Public contract for read-only storage catalog browsing, reusable by API and future runners. */
public interface StorageCatalog {
  StorageRootsResult roots();

  List<StorageEntry> entries(String id, String path);
}
