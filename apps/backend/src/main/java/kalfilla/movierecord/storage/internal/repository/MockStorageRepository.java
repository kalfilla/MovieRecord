package kalfilla.movierecord.storage.internal.repository;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeMap;
import kalfilla.movierecord.storage.StorageRoot;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

/**
 * Read-only repository that parses a configured synthetic JSON fixture file into an immutable
 * in-memory snapshot without ever resolving or touching the represented paths on disk.
 */
@Slf4j
public class MockStorageRepository {
  static final long MAX_MOCK_FILE_BYTES = 50_000_000L;

  static final String REASON_DISABLED = "disabled";
  static final String REASON_MISSING = "missing";
  static final String REASON_TOO_LARGE = "too_large";
  static final String REASON_INVALID_JSON = "invalid_json";
  static final String REASON_INVALID_PATH = "invalid_path";
  static final String REASON_IO_ERROR = "io_error";

  private final MockStorageSnapshot snapshot;

  public MockStorageRepository(
      ObjectMapper json, @Value("${movierecord.storage.mock-file:}") String file) {
    this.snapshot = load(json, file);
    if (!snapshot.available()) {
      log.warn("Storage mock catalog unavailable: reason={}", snapshot.reason());
    }
  }

  public MockStorageSnapshot snapshot() {
    return snapshot;
  }

  private MockStorageSnapshot load(ObjectMapper json, String file) {
    if (file == null || file.isBlank()) {
      return unavailable(REASON_DISABLED);
    }
    Path mockPath;
    try {
      mockPath = Path.of(file);
    } catch (RuntimeException ex) {
      return unavailable(REASON_MISSING);
    }
    JsonNode tree;
    try {
      if (!Files.isRegularFile(mockPath)) {
        return unavailable(REASON_MISSING);
      }
      if (Files.size(mockPath) > MAX_MOCK_FILE_BYTES) {
        return unavailable(REASON_TOO_LARGE);
      }
      try (InputStream in = Files.newInputStream(mockPath)) {
        tree = json.readTree(in);
      }
    } catch (JacksonException ex) {
      return unavailable(REASON_INVALID_JSON);
    } catch (IOException | SecurityException ex) {
      return unavailable(REASON_IO_ERROR);
    }

    JsonNode pathArray;
    boolean schemaV2 = false;
    if (tree == null) {
      return unavailable(REASON_INVALID_JSON);
    } else if (tree.isArray()) {
      pathArray = tree;
    } else if (tree.isObject() && tree.has("files") && tree.get("files").isArray()) {
      pathArray = tree.get("files");
      schemaV2 = true;
    } else {
      return unavailable(REASON_INVALID_JSON);
    }

    Map<String, List<List<String>>> byRootKey = new TreeMap<>();
    for (JsonNode item : pathArray) {
      JsonNode pathNode = schemaV2 ? item.get("path") : item;
      if (pathNode == null || !pathNode.isString()) {
        return unavailable(REASON_INVALID_JSON);
      }
      ParsedPath parsed = parseSyntheticPath(pathNode.asString());
      if (parsed == null) {
        return unavailable(REASON_INVALID_PATH);
      }
      byRootKey
          .computeIfAbsent(parsed.rootKey(), unused -> new ArrayList<>())
          .add(parsed.segments());
    }

    Map<String, List<List<String>>> rootsById = new LinkedHashMap<>();
    List<StorageRoot> rootSummaries = new ArrayList<>();
    int index = 0;
    for (Map.Entry<String, List<List<String>>> entry : byRootKey.entrySet()) {
      List<List<String>> paths = entry.getValue();
      if (hasFileDirectoryCollision(paths)) {
        return unavailable(REASON_INVALID_PATH);
      }
      String id = MockStorageSnapshot.sha256Hex(entry.getKey());
      rootsById.put(id, List.copyOf(paths));
      rootSummaries.add(new StorageRoot(id, "Source " + ++index));
    }
    return new MockStorageSnapshot(true, null, Map.copyOf(rootsById), List.copyOf(rootSummaries));
  }

  private static MockStorageSnapshot unavailable(String reason) {
    return new MockStorageSnapshot(false, reason, Map.of(), List.of());
  }

  private static ParsedPath parseSyntheticPath(String raw) {
    if (raw == null || raw.isBlank()) {
      return null;
    }
    String value = raw.replace('\\', '/');
    String[] parts = value.split("/", -1);
    String rootKey;
    int start;
    if (value.matches("^[A-Za-z]:/.*")) {
      rootKey = parts[0].toUpperCase(Locale.ROOT);
      start = 1;
    } else if (value.startsWith("//")
        && parts.length >= 5
        && !parts[2].isBlank()
        && !parts[3].isBlank()) {
      rootKey = "//" + parts[2] + "/" + parts[3];
      start = 4;
    } else {
      return null;
    }
    List<String> segments = new ArrayList<>();
    for (int i = start; i < parts.length; i++) {
      String segment = parts[i];
      if (segment.isBlank() || ".".equals(segment) || "..".equals(segment)) {
        return null;
      }
      segments.add(segment);
    }
    if (segments.isEmpty()) {
      return null;
    }
    return new ParsedPath(rootKey, List.copyOf(segments));
  }

  private static boolean hasFileDirectoryCollision(List<List<String>> paths) {
    HashSet<List<String>> uniquePaths = new HashSet<>(paths);
    for (List<String> path : uniquePaths) {
      for (int i = 1; i < path.size(); i++) {
        if (uniquePaths.contains(path.subList(0, i))) {
          return true;
        }
      }
    }
    return false;
  }

  private record ParsedPath(String rootKey, List<String> segments) {}
}
