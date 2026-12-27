package kalfilla.movierecord.storage.internal.controller;

import java.util.List;
import kalfilla.movierecord.storage.StorageRoot;

public record StorageRootsResponse(boolean available, List<StorageRoot> roots, String reason) {}
