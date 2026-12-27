package kalfilla.movierecord.jobs;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.concurrent.ConcurrentHashMap;

public class ProcessCircuitBreakerRegistry {
  public static final int DEFAULT_FAILURE_THRESHOLD = 3;
  public static final Duration DEFAULT_OPEN_DURATION = Duration.ofSeconds(60);

  public enum State {
    CLOSED,
    OPEN,
    HALF_OPEN
  }

  public record Snapshot(
      String key, State state, int failureCount, String lastFailureReason, Instant nextRetryAt) {}

  private final int failureThreshold;
  private final Duration openDuration;
  private final Clock clock;
  private final ConcurrentHashMap<String, BreakerState> breakers = new ConcurrentHashMap<>();

  public ProcessCircuitBreakerRegistry() {
    this(DEFAULT_FAILURE_THRESHOLD, DEFAULT_OPEN_DURATION, Clock.systemUTC());
  }

  public ProcessCircuitBreakerRegistry(int failureThreshold, Duration openDuration) {
    this(failureThreshold, openDuration, Clock.systemUTC());
  }

  public ProcessCircuitBreakerRegistry(int failureThreshold, Duration openDuration, Clock clock) {
    if (failureThreshold < 1) {
      throw new IllegalArgumentException("failureThreshold must be >= 1");
    }
    if (openDuration == null || openDuration.isNegative() || openDuration.isZero()) {
      throw new IllegalArgumentException("openDuration must be positive");
    }
    this.failureThreshold = failureThreshold;
    this.openDuration = openDuration;
    this.clock = Objects.requireNonNull(clock, "clock");
  }

  public boolean allowRequest(String key) {
    BreakerState breaker = breakers.computeIfAbsent(normalizeKey(key), k -> new BreakerState());
    synchronized (breaker) {
      if (breaker.state == State.OPEN) {
        if (breaker.nextRetryAt != null && !clock.instant().isBefore(breaker.nextRetryAt)) {
          breaker.state = State.HALF_OPEN;
          breaker.probeInFlight = true;
          return true;
        }
        return false;
      }
      if (breaker.state == State.HALF_OPEN) {
        if (breaker.probeInFlight) {
          return false;
        }
        breaker.probeInFlight = true;
        return true;
      }
      return true;
    }
  }

  public boolean containsKey(String key) {
    if (key == null || key.isBlank()) {
      return false;
    }
    return breakers.containsKey(key.trim());
  }

  public void recordSuccess(String key) {
    BreakerState breaker = breakers.computeIfAbsent(normalizeKey(key), k -> new BreakerState());
    synchronized (breaker) {
      breaker.state = State.CLOSED;
      breaker.failureCount = 0;
      breaker.lastFailureReason = null;
      breaker.nextRetryAt = null;
      breaker.probeInFlight = false;
    }
  }

  public void recordFailure(String key, String reason) {
    BreakerState breaker = breakers.computeIfAbsent(normalizeKey(key), k -> new BreakerState());
    synchronized (breaker) {
      breaker.failureCount++;
      breaker.lastFailureReason = reason;
      if (breaker.state == State.HALF_OPEN || breaker.failureCount >= failureThreshold) {
        breaker.state = State.OPEN;
        breaker.nextRetryAt = clock.instant().plus(openDuration);
        breaker.probeInFlight = false;
      }
    }
  }

  public void reset(String key) {
    String normalized = normalizeKey(key);
    BreakerState breaker = breakers.computeIfAbsent(normalized, k -> new BreakerState());
    synchronized (breaker) {
      breaker.state = State.CLOSED;
      breaker.failureCount = 0;
      breaker.lastFailureReason = null;
      breaker.nextRetryAt = null;
      breaker.probeInFlight = false;
    }
  }

  public List<Snapshot> snapshots() {
    return breakers.entrySet().stream()
        .sorted(Comparator.comparing(entry -> entry.getKey()))
        .map(
            entry -> {
              BreakerState breaker = entry.getValue();
              synchronized (breaker) {
                return new Snapshot(
                    entry.getKey(),
                    breaker.state,
                    breaker.failureCount,
                    breaker.lastFailureReason,
                    breaker.nextRetryAt);
              }
            })
        .toList();
  }

  private static String normalizeKey(String key) {
    if (key == null || key.isBlank()) {
      throw new IllegalArgumentException("Circuit breaker key must not be blank");
    }
    return key.trim();
  }

  private static final class BreakerState {
    private State state = State.CLOSED;
    private int failureCount;
    private String lastFailureReason;
    private Instant nextRetryAt;
    private boolean probeInFlight;
  }
}
