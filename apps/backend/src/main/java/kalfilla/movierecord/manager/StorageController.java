package kalfilla.movierecord.manager;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import tools.jackson.databind.ObjectMapper;

@RestController
@RequestMapping("/api/v1/manager/storage")
final class StorageController {
  record Root(String id, String label) {}

  record Roots(boolean available, List<Root> roots, String reason) {}

  record Entry(String name, String path, String type) {}

  record Entries(List<Entry> entries) {}

  private final ManagerIdentity identity;
  private final Map<String, List<List<String>>> roots = new TreeMap<>();
  private final boolean available;

  StorageController(
      ManagerIdentity identity,
      ObjectMapper json,
      @Value("${movierecord.storage.mock-file:}") String file) {
    this.identity = identity;
    boolean loaded = false;
    try {
      if (file.isBlank()
          || !Files.isRegularFile(Path.of(file))
          || Files.size(Path.of(file)) > 50_000_000) throw new IllegalStateException();
      var tree = json.readTree(Path.of(file).toFile());
      if (!tree.isArray()) throw new IllegalArgumentException();
      Map<String, List<List<String>>> source = new TreeMap<>();
      for (var item : tree) {
        if (!item.isTextual()) throw new IllegalArgumentException();
        String value = item.asString().replace('\\', '/');
        String[] parts = value.split("/");
        String root;
        int start;
        if (value.matches("^[A-Za-z]:/.*")) {
          root = parts[0].toUpperCase();
          start = 1;
        } else if (value.startsWith("//")
            && parts.length >= 5
            && !parts[2].isBlank()
            && !parts[3].isBlank()) {
          root = "//" + parts[2] + "/" + parts[3];
          start = 4;
        } else throw new IllegalArgumentException();
        List<String> segments = new ArrayList<>();
        for (int i = start; i < parts.length; i++) {
          if (parts[i].isBlank() || parts[i].equals(".") || parts[i].equals(".."))
            throw new IllegalArgumentException();
          segments.add(parts[i]);
        }
        if (segments.isEmpty()) throw new IllegalArgumentException();
        source.computeIfAbsent(root, unused -> new ArrayList<>()).add(segments);
      }
      for (var entry : source.values()) {
        var files = new HashSet<List<String>>(entry);
        for (var path : entry) {
          for (int i = 1; i < path.size(); i++) {
            if (files.contains(path.subList(0, i))) throw new IllegalArgumentException();
          }
        }
        roots.put(UUID.randomUUID().toString(), entry);
      }
      loaded = true;
    } catch (Exception ex) {
      roots.clear();
    }
    available = loaded;
  }

  @GetMapping("/roots")
  Roots roots(@RequestHeader(value = "Authorization", required = false) String auth) {
    identity.requireCatalogAdmin(auth);
    List<Root> result = new ArrayList<>();
    int n = 0;
    for (String id : roots.keySet()) result.add(new Root(id, "Source " + ++n));
    return new Roots(available, result, available ? null : "mock_unavailable");
  }

  @GetMapping("/roots/{id}/entries")
  Entries entries(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @PathVariable String id,
      @RequestParam(defaultValue = "") String path) {
    identity.requireCatalogAdmin(auth);
    if (!available) throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE);
    if (!path.isEmpty()
        && (path.startsWith("/")
            || path.endsWith("/")
            || path.contains("\\")
            || List.of(path.split("/", -1)).stream()
                .anyMatch(s -> s.isBlank() || s.equals(".") || s.equals(".."))))
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
    var files = roots.get(id);
    if (files == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    List<String> prefix = path.isEmpty() ? List.of() : List.of(path.split("/"));
    Map<String, Entry> found = new TreeMap<>();
    for (var segments : files) {
      if (segments.size() <= prefix.size() || !segments.subList(0, prefix.size()).equals(prefix))
        continue;
      String name = segments.get(prefix.size());
      String child = path.isEmpty() ? name : path + "/" + name;
      String type = segments.size() == prefix.size() + 1 ? "file" : "directory";
      found.put(name, new Entry(name, child, type));
    }
    if (!prefix.isEmpty() && found.isEmpty())
      throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    return new Entries(List.copyOf(found.values()));
  }
}
