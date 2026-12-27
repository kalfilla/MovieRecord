package kalfilla.movierecord.jobs;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.Test;

class ProcessCircuitBreakerRegistryTest {
  private static final class MutableClock extends Clock {
    private final AtomicReference<Instant> current;
    private final ZoneId zone;

    private MutableClock(Instant start, ZoneId zone) {
      this.current = new AtomicReference<>(start);
      this.zone = zone;
    }

    void advance(Duration duration) {
      current.updateAndGet(instant -> instant.plus(duration));
    }

    @Override
    public ZoneId getZone() {
      return zone;
    }

    @Override
    public Clock withZone(ZoneId zone) {
      return new MutableClock(current.get(), zone);
    }

    @Override
    public Instant instant() {
      return current.get();
    }
  }

  @Test
  void transitionsClosedToOpenToHalfOpenToClosed() {
    MutableClock clock = new MutableClock(Instant.parse("2026-12-26T20:00:00Z"), ZoneOffset.UTC);
    var registry = new ProcessCircuitBreakerRegistry(3, Duration.ofSeconds(60), clock);

    assertThat(registry.allowRequest("STORAGE_SCAN")).isTrue();
    registry.recordFailure("STORAGE_SCAN", "timeout-1");
    registry.recordFailure("STORAGE_SCAN", "timeout-2");
    assertThat(registry.allowRequest("STORAGE_SCAN")).isTrue();

    registry.recordFailure("STORAGE_SCAN", "timeout-3");
    assertThat(registry.allowRequest("STORAGE_SCAN")).isFalse();

    var openSnapshot = registry.snapshots().getFirst();
    assertThat(openSnapshot.key()).isEqualTo("STORAGE_SCAN");
    assertThat(openSnapshot.state()).isEqualTo(ProcessCircuitBreakerRegistry.State.OPEN);
    assertThat(openSnapshot.failureCount()).isEqualTo(3);
    assertThat(openSnapshot.lastFailureReason()).isEqualTo("timeout-3");
    assertThat(openSnapshot.nextRetryAt()).isEqualTo(Instant.parse("2026-12-26T20:01:00Z"));

    clock.advance(Duration.ofSeconds(59));
    assertThat(registry.allowRequest("STORAGE_SCAN")).isFalse();

    clock.advance(Duration.ofSeconds(1));
    assertThat(registry.allowRequest("STORAGE_SCAN")).isTrue();
    assertThat(registry.snapshots().getFirst().state())
        .isEqualTo(ProcessCircuitBreakerRegistry.State.HALF_OPEN);

    registry.recordSuccess("STORAGE_SCAN");
    var closedSnapshot = registry.snapshots().getFirst();
    assertThat(closedSnapshot.state()).isEqualTo(ProcessCircuitBreakerRegistry.State.CLOSED);
    assertThat(closedSnapshot.failureCount()).isZero();
    assertThat(closedSnapshot.lastFailureReason()).isNull();
    assertThat(closedSnapshot.nextRetryAt()).isNull();
  }

  @Test
  void transitionsHalfOpenBackToOpenOnFailure() {
    MutableClock clock = new MutableClock(Instant.parse("2026-12-26T20:00:00Z"), ZoneOffset.UTC);
    var registry = new ProcessCircuitBreakerRegistry(2, Duration.ofSeconds(30), clock);

    registry.recordFailure("METADATA_ENRICH", "err-1");
    registry.recordFailure("METADATA_ENRICH", "err-2");
    assertThat(registry.allowRequest("METADATA_ENRICH")).isFalse();

    clock.advance(Duration.ofSeconds(30));
    assertThat(registry.allowRequest("METADATA_ENRICH")).isTrue();
    assertThat(registry.snapshots().getFirst().state())
        .isEqualTo(ProcessCircuitBreakerRegistry.State.HALF_OPEN);

    registry.recordFailure("METADATA_ENRICH", "probe-failed");
    assertThat(registry.allowRequest("METADATA_ENRICH")).isFalse();
    var reopened = registry.snapshots().getFirst();
    assertThat(reopened.state()).isEqualTo(ProcessCircuitBreakerRegistry.State.OPEN);
    assertThat(reopened.failureCount()).isEqualTo(3);
    assertThat(reopened.lastFailureReason()).isEqualTo("probe-failed");
    assertThat(reopened.nextRetryAt()).isEqualTo(Instant.parse("2026-12-26T20:01:00Z"));
  }

  @Test
  void resetRestoresClosedStateImmediately() {
    MutableClock clock = new MutableClock(Instant.parse("2026-12-26T20:00:00Z"), ZoneOffset.UTC);
    var registry = new ProcessCircuitBreakerRegistry(1, Duration.ofSeconds(60), clock);

    registry.recordFailure("QUARANTINE_PURGE", "disk-busy");
    assertThat(registry.allowRequest("QUARANTINE_PURGE")).isFalse();

    registry.reset("QUARANTINE_PURGE");
    assertThat(registry.allowRequest("QUARANTINE_PURGE")).isTrue();
    var snapshot = registry.snapshots().getFirst();
    assertThat(snapshot.state()).isEqualTo(ProcessCircuitBreakerRegistry.State.CLOSED);
    assertThat(snapshot.failureCount()).isZero();
    assertThat(snapshot.lastFailureReason()).isNull();
    assertThat(snapshot.nextRetryAt()).isNull();
  }

  @Test
  void enforcesSingleProbeInHalfOpenStateAndReportsContainsKey() {
    MutableClock clock = new MutableClock(Instant.parse("2026-12-26T20:00:00Z"), ZoneOffset.UTC);
    var registry = new ProcessCircuitBreakerRegistry(1, Duration.ofSeconds(30), clock);

    assertThat(registry.containsKey("STORAGE_SCAN")).isFalse();
    registry.recordFailure("STORAGE_SCAN", "io-err");
    assertThat(registry.containsKey("STORAGE_SCAN")).isTrue();
    assertThat(registry.containsKey("UNKNOWN_KEY")).isFalse();
    assertThat(registry.containsKey("  ")).isFalse();

    assertThat(registry.allowRequest("STORAGE_SCAN")).isFalse();
    clock.advance(Duration.ofSeconds(30));

    // Only the first caller is allowed as the single HALF_OPEN probe
    assertThat(registry.allowRequest("STORAGE_SCAN")).isTrue();
    assertThat(registry.allowRequest("STORAGE_SCAN")).isFalse();

    // After failure, breaker reopens and probe flag clears for the next cooldown window
    registry.recordFailure("STORAGE_SCAN", "probe-failed");
    assertThat(registry.allowRequest("STORAGE_SCAN")).isFalse();
    clock.advance(Duration.ofSeconds(30));
    assertThat(registry.allowRequest("STORAGE_SCAN")).isTrue();
    assertThat(registry.allowRequest("STORAGE_SCAN")).isFalse();

    registry.recordSuccess("STORAGE_SCAN");
    assertThat(registry.allowRequest("STORAGE_SCAN")).isTrue();
    assertThat(registry.allowRequest("STORAGE_SCAN")).isTrue();
  }
}
