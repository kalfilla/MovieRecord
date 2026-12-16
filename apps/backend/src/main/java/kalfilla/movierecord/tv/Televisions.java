package kalfilla.movierecord.tv;

import jakarta.annotation.PreDestroy;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.sql.Connection;
import java.sql.DriverManager;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import kalfilla.movierecord.features.ConditionalOnApi;
import org.springframework.core.env.Environment;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@ConditionalOnApi
@RestController
public class Televisions {
  private final Identity identity;
  private final Connection db;
  private final SecureRandom rng = new SecureRandom();
  private final Map<String, Pending> waiting = new HashMap<>();
  private final Map<String, State> active = new HashMap<>();
  private final Map<String, Integer> attempts = new HashMap<>();
  private long window;

  record Pending(String hash, long expires) {}

  record State(long seen, String command, long seq, String status) {}

  record Request(
      String action, String token, String code, String name, String id, String status, long seq) {}

  record Entry(String id, String name, boolean online, String status) {}

  public Televisions(Environment env) throws Exception {
    identity = new Identity(env);
    db =
        identity.local
            ? DriverManager.getConnection("jdbc:h2:file:./private/tv")
            : DriverManager.getConnection(
                env.getRequiredProperty("SPRING_DATASOURCE_URL"),
                env.getRequiredProperty("SPRING_DATASOURCE_USERNAME"),
                env.getRequiredProperty("SPRING_DATASOURCE_PASSWORD"));
    try (var in = getClass().getResourceAsStream("/db/migration/V1__televisions.sql");
        var st = db.createStatement()) {
      st.execute(new String(in.readAllBytes(), StandardCharsets.UTF_8));
    }
  }

  @PreDestroy
  void close() throws Exception {
    db.close();
  }

  @GetMapping("/api/config")
  public Map<String, Object> settings() {
    return identity.settings();
  }

  private static String hash(String token) throws Exception {
    return HexFormat.of()
        .formatHex(
            MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));
  }

  private static void require(boolean valid) {
    if (!valid) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
  }

  @PostMapping("/api/tv")
  public Object handle(
      @RequestBody Request req,
      @RequestHeader(value = "Authorization", defaultValue = "") String auth)
      throws Exception {
    require(req.action() != null);
    String owner = Set.of("start", "poll").contains(req.action()) ? null : identity.subject(auth);
    return execute(req, owner);
  }

  private synchronized Object execute(Request r, String owner) throws Exception {
    long now = System.currentTimeMillis();
    waiting.values().removeIf(p -> p.expires <= now);
    active.values().removeIf(p -> now - p.seen > 30000);
    if (now - window >= 60000) {
      window = now;
      attempts.clear();
    }
    if (r.action.equals("start")) {
      if (waiting.size() >= 100) throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS);
      String code;
      do {
        code = Integer.toString(100000 + rng.nextInt(900000));
      } while (waiting.containsKey(code));
      String token = UUID.randomUUID().toString();
      waiting.put(code, new Pending(hash(token), now + 300000));
      return Map.of("code", code, "token", token, "url", identity.base + "/#pair=" + code);
    }
    if (r.action.equals("poll")) {
      require(r.token != null && r.token.length() == 36);
      String digest = hash(r.token);
      for (var e : waiting.entrySet())
        if (e.getValue().hash.equals(digest)) return Map.of("code", e.getKey());
      try (var s = db.prepareStatement("SELECT id,label FROM televisions WHERE token_hash=?")) {
        s.setString(1, digest);
        try (var rows = s.executeQuery()) {
          if (!rows.next()) throw new ResponseStatusException(HttpStatus.GONE);
          String id = rows.getString(1);
          State old = active.getOrDefault(id, new State(now, "stop", 0, "idle"));
          String status =
              r.seq == old.seq
                      && r.status != null
                      && Set.of("playing", "paused", "idle", "error", "loading").contains(r.status)
                  ? r.status
                  : old.status;
          active.put(id, new State(now, old.command, old.seq, status));
          return Map.of("name", rows.getString(2), "command", old.command, "seq", old.seq);
        }
      }
    }
    if (r.action.equals("link")) {
      if (attempts.merge(owner, 1, Integer::sum) > 8)
        throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS);
      Pending p = waiting.get(r.code);
      require(p != null && r.name != null && !r.name.isBlank() && r.name.length() <= 32);
      try (var s =
          db.prepareStatement(
              "INSERT INTO televisions(id,owner_id,label,token_hash) VALUES(?,?,?,?)")) {
        s.setString(1, UUID.randomUUID().toString());
        s.setString(2, owner);
        s.setString(3, r.name.strip());
        s.setString(4, p.hash);
        s.executeUpdate();
      }
      waiting.remove(r.code);
    } else if (!r.action.equals("list")) {
      require(r.id != null);
      try (var s = db.prepareStatement("SELECT id FROM televisions WHERE id=? AND owner_id=?")) {
        s.setString(1, r.id);
        s.setString(2, owner);
        try (var rows = s.executeQuery()) {
          require(rows.next());
        }
      }
      if (r.action.equals("remove")) {
        try (var s = db.prepareStatement("DELETE FROM televisions WHERE id=? AND owner_id=?")) {
          s.setString(1, r.id);
          s.setString(2, owner);
          s.executeUpdate();
        }
        active.remove(r.id);
      } else {
        State old = active.get(r.id);
        require(
            old != null
                && now - old.seen < 6000
                && Set.of("play", "stop", "pause").contains(r.action));
        active.put(r.id, new State(old.seen, r.action, old.seq + 1, "pending"));
      }
    }
    List<Entry> result = new ArrayList<>();
    try (var s =
        db.prepareStatement(
            "SELECT id,label FROM televisions WHERE owner_id=? ORDER BY label,id")) {
      s.setString(1, owner);
      try (var rows = s.executeQuery()) {
        while (rows.next()) {
          String id = rows.getString(1);
          State v = active.get(id);
          boolean online = v != null && now - v.seen < 6000;
          result.add(new Entry(id, rows.getString(2), online, online ? v.status : "offline"));
        }
      }
    }
    return result;
  }
}
