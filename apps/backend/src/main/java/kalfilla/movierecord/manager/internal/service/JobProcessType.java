package kalfilla.movierecord.manager.internal.service;

import java.util.Locale;
import java.util.Optional;

public enum JobProcessType {
  STORAGE_SCAN,
  STORAGE_NORMALIZE,
  STORAGE_MOVE,
  DUPLICATE_DETECTION,
  METADATA_ENRICH,
  SERIES_GAP_REPORT,
  LIBRARY_PUBLISH,
  QUARANTINE_PURGE,
  LOG_PURGE;

  public static Optional<JobProcessType> fromCode(String raw) {
    if (raw == null || raw.isBlank()) {
      return Optional.empty();
    }
    String normalized = raw.trim().toUpperCase(Locale.ROOT);
    try {
      return Optional.of(JobProcessType.valueOf(normalized));
    } catch (IllegalArgumentException ex) {
      return Optional.empty();
    }
  }
}
