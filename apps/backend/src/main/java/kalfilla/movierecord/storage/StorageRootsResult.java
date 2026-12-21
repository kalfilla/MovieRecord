package kalfilla.movierecord.storage;

import java.util.List;

public record StorageRootsResult(boolean available, List<StorageRoot> roots, String reason) {}
