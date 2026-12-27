package kalfilla.movierecord.jobs.internal.controller;

import io.swagger.v3.oas.annotations.Operation;
import java.time.Instant;
import java.util.List;
import kalfilla.movierecord.jobs.internal.service.JobsService;
import kalfilla.movierecord.security.IdentityVerifier;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/circuit-breakers")
@RequiredArgsConstructor
public class CircuitBreakersController {
  private final IdentityVerifier identity;
  private final JobsService service;

  public record CircuitBreakerResponse(
      String key, String state, int failureCount, String lastFailureReason, Instant nextRetryAt) {}

  @Operation(summary = "Inspect process circuit breaker snapshots")
  @GetMapping
  public List<CircuitBreakerResponse> circuitBreakers(
      @RequestHeader(value = "Authorization", required = false) String auth) {
    identity.requireCatalogAdmin(auth);
    return service.circuitBreakers().stream()
        .map(
            s ->
                new CircuitBreakerResponse(
                    s.key(),
                    s.state().name(),
                    s.failureCount(),
                    s.lastFailureReason(),
                    s.nextRetryAt()))
        .toList();
  }

  @Operation(summary = "Reset a process circuit breaker to CLOSED")
  @PostMapping("/{key}/reset")
  public CircuitBreakerResponse resetCircuitBreaker(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @PathVariable String key) {
    identity.requireCatalogAdmin(auth);
    var snapshot = service.resetCircuitBreaker(key);
    return new CircuitBreakerResponse(
        snapshot.key(),
        snapshot.state().name(),
        snapshot.failureCount(),
        snapshot.lastFailureReason(),
        snapshot.nextRetryAt());
  }
}
