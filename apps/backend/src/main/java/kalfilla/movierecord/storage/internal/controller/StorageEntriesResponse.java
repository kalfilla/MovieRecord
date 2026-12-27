package kalfilla.movierecord.storage.internal.controller;

import java.util.List;
import kalfilla.movierecord.storage.StorageEntry;

public record StorageEntriesResponse(List<StorageEntry> entries) {}
