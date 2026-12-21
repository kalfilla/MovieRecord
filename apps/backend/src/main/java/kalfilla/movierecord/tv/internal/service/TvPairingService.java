package kalfilla.movierecord.tv.internal.service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import kalfilla.movierecord.tv.internal.repository.TvRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@RequiredArgsConstructor
public class TvPairingService {
  private final TvIdentityService identity;
  private final TvRepository repository;
  private final SecureRandom rng = new SecureRandom();
  private final Map<String, Pending> waiting = new HashMap<>();
  private final Map<String, State> active = new HashMap<>();
  private final Map<String, Integer> attempts = new HashMap<>();
  private long window;

  private record Pending(String hash, long expires) {}

  private record State(long seen, String command, long seq, String status) {}

  public record Command(
      String action, String token, String code, String name, String id, String status, long seq) {}

  public record TvStatus(String id, String name, boolean online, String status) {}

  private static String hash(String token) throws Exception {
    return HexFormat.of()
        .formatHex(
            MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));
  }

  private static void require(boolean valid) {
    if (!valid) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
    }
  }

  public synchronized Object execute(Command r, String owner) throws Exception {
    long now = System.currentTimeMillis();
    waiting.values().removeIf(p -> p.expires <= now);
    active.values().removeIf(p -> now - p.seen > 30000);
    if (now - window >= 60000) {
      window = now;
      attempts.clear();
    }
    if (r.action().equals("start")) {
      if (waiting.size() >= 100) {
        throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS);
      }
      String code;
      do {
        code = Integer.toString(100000 + rng.nextInt(900000));
      } while (waiting.containsKey(code));
      String token = UUID.randomUUID().toString();
      waiting.put(code, new Pending(hash(token), now + 300000));
      return Map.of("code", code, "token", token, "url", identity.base() + "/#pair=" + code);
    }
    if (r.action().equals("poll")) {
      require(r.token() != null && r.token().length() == 36);
      String digest = hash(r.token());
      for (var e : waiting.entrySet()) {
        if (e.getValue().hash.equals(digest)) {
          return Map.of("code", e.getKey());
        }
      }
      var tv =
          repository
              .findByTokenHash(digest)
              .orElseThrow(() -> new ResponseStatusException(HttpStatus.GONE));
      State old = active.getOrDefault(tv.id(), new State(now, "stop", 0, "idle"));
      String status =
          r.seq() == old.seq
                  && r.status() != null
                  && Set.of("playing", "paused", "idle", "error", "loading").contains(r.status())
              ? r.status()
              : old.status;
      active.put(tv.id(), new State(now, old.command, old.seq, status));
      return Map.of("name", tv.label(), "command", old.command, "seq", old.seq);
    }
    if (r.action().equals("link")) {
      if (attempts.merge(owner, 1, Integer::sum) > 8) {
        throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS);
      }
      Pending p = waiting.get(r.code());
      require(p != null && r.name() != null && !r.name().isBlank() && r.name().length() <= 32);
      repository.insert(UUID.randomUUID().toString(), owner, r.name().strip(), p.hash);
      waiting.remove(r.code());
    } else if (!r.action().equals("list")) {
      require(r.id() != null);
      require(repository.existsByIdAndOwner(r.id(), owner));
      if (r.action().equals("remove")) {
        repository.deleteByIdAndOwner(r.id(), owner);
        active.remove(r.id());
      } else {
        State old = active.get(r.id());
        require(
            old != null
                && now - old.seen < 6000
                && Set.of("play", "stop", "pause").contains(r.action()));
        active.put(r.id(), new State(old.seen, r.action(), old.seq + 1, "pending"));
      }
    }
    List<TvStatus> result = new ArrayList<>();
    for (var row : repository.findAllByOwner(owner)) {
      State v = active.get(row.id());
      boolean online = v != null && now - v.seen < 6000;
      result.add(new TvStatus(row.id(), row.label(), online, online ? v.status : "offline"));
    }
    return result;
  }
}
