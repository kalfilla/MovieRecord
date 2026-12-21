package kalfilla.movierecord.tv.internal.controller;

import java.util.List;
import java.util.Map;
import java.util.Set;
import kalfilla.movierecord.tv.internal.service.TvIdentityService;
import kalfilla.movierecord.tv.internal.service.TvPairingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequiredArgsConstructor
public class TelevisionsController {
  private final TvIdentityService identity;
  private final TvPairingService pairing;

  public record TvRequest(
      String action, String token, String code, String name, String id, String status, long seq) {}

  public record TvEntry(String id, String name, boolean online, String status) {}

  @GetMapping("/api/config")
  public Map<String, Object> settings() {
    return identity.settings();
  }

  @PostMapping("/api/tv")
  public Object handle(
      @RequestBody TvRequest req,
      @RequestHeader(value = "Authorization", defaultValue = "") String auth)
      throws Exception {
    if (req.action() == null) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
    }
    String owner = Set.of("start", "poll").contains(req.action()) ? null : identity.subject(auth);
    Object result =
        pairing.execute(
            new TvPairingService.Command(
                req.action(),
                req.token(),
                req.code(),
                req.name(),
                req.id(),
                req.status(),
                req.seq()),
            owner);
    if (result instanceof List<?> list) {
      return list.stream()
          .map(TvPairingService.TvStatus.class::cast)
          .map(s -> new TvEntry(s.id(), s.name(), s.online(), s.status()))
          .toList();
    }
    return result;
  }
}
