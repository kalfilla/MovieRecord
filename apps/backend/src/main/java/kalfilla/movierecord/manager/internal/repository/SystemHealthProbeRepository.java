package kalfilla.movierecord.manager.internal.repository;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.atomic.AtomicReference;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;

public class SystemHealthProbeRepository {
  private static final Duration KEYCLOAK_CACHE_TTL = Duration.ofSeconds(15);
  private static final Duration KEYCLOAK_TIMEOUT = Duration.ofMillis(1500);

  private final JdbcTemplate jdbc;
  private final String keycloakIssuerUri;
  private final HttpClient httpClient;
  private final AtomicReference<CachedKeycloakProbe> keycloakCache = new AtomicReference<>();

  public record DbProbeResult(
      boolean up, long latencyMs, int storageUnitCount, int agentCount, int runningJobCount) {}

  public record KeycloakProbeResult(boolean up, long latencyMs, String endpoint) {}

  private record CachedKeycloakProbe(Instant checkedAt, KeycloakProbeResult result) {}

  public SystemHealthProbeRepository(
      JdbcTemplate jdbc,
      @Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri:}") String keycloakIssuerUri) {
    this.jdbc = jdbc;
    this.keycloakIssuerUri = keycloakIssuerUri == null ? "" : keycloakIssuerUri.trim();
    this.httpClient = HttpClient.newBuilder().connectTimeout(KEYCLOAK_TIMEOUT).build();
  }

  public DbProbeResult probeDatabase() {
    long startNs = System.nanoTime();
    try {
      Integer one = jdbc.queryForObject("SELECT 1", Integer.class);
      long latencyMs = Math.max(1L, (System.nanoTime() - startNs) / 1_000_000L);
      boolean up = one != null && one == 1;
      int units = safeCount("storage_unit");
      int agents = safeCount("discovery_agent");
      int runningJobs =
          safeCountWhere("durable_job", "status IN ('RUNNING', 'PENDING', 'QUEUED')");
      return new DbProbeResult(up, latencyMs, units, agents, runningJobs);
    } catch (Exception ex) {
      long latencyMs = Math.max(1L, (System.nanoTime() - startNs) / 1_000_000L);
      return new DbProbeResult(false, latencyMs, 0, 0, 0);
    }
  }

  public KeycloakProbeResult probeKeycloak() {
    CachedKeycloakProbe cached = keycloakCache.get();
    Instant now = Instant.now();
    if (cached != null
        && Duration.between(cached.checkedAt(), now).compareTo(KEYCLOAK_CACHE_TTL) < 0) {
      return cached.result();
    }

    String endpoint =
        keycloakIssuerUri.isEmpty()
            ? ""
            : keycloakIssuerUri.replaceAll("/+$", "") + "/protocol/openid-connect/certs";
    KeycloakProbeResult result;
    if (endpoint.isEmpty()) {
      result = new KeycloakProbeResult(false, 0L, "unconfigured");
    } else {
      long startNs = System.nanoTime();
      try {
        HttpRequest req =
            HttpRequest.newBuilder(URI.create(endpoint))
                .timeout(KEYCLOAK_TIMEOUT)
                .GET()
                .build();
        HttpResponse<Void> resp = httpClient.send(req, HttpResponse.BodyHandlers.discarding());
        long latencyMs = Math.max(1L, (System.nanoTime() - startNs) / 1_000_000L);
        boolean up = resp.statusCode() >= 200 && resp.statusCode() < 400;
        result = new KeycloakProbeResult(up, latencyMs, endpoint);
      } catch (Exception ex) {
        long latencyMs = Math.max(1L, (System.nanoTime() - startNs) / 1_000_000L);
        result = new KeycloakProbeResult(false, latencyMs, endpoint);
      }
    }
    keycloakCache.set(new CachedKeycloakProbe(now, result));
    return result;
  }

  private int safeCount(String table) {
    try {
      Integer value = jdbc.queryForObject("SELECT COUNT(*) FROM " + table, Integer.class);
      return value == null ? 0 : value;
    } catch (Exception ex) {
      return 0;
    }
  }

  private int safeCountWhere(String table, String whereClause) {
    try {
      Integer value =
          jdbc.queryForObject("SELECT COUNT(*) FROM " + table + " WHERE " + whereClause, Integer.class);
      return value == null ? 0 : value;
    } catch (Exception ex) {
      return 0;
    }
  }
}
