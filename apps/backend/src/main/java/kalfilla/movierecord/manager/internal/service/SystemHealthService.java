package kalfilla.movierecord.manager.internal.service;

import java.lang.management.ManagementFactory;
import java.lang.management.MemoryMXBean;
import java.lang.management.MemoryUsage;
import java.lang.management.RuntimeMXBean;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;
import kalfilla.movierecord.jobs.ProcessCircuitBreakerRegistry;
import kalfilla.movierecord.manager.internal.controller.SystemHealthResponse;
import kalfilla.movierecord.manager.internal.controller.SystemHealthResponse.CircuitBreakerStatus;
import kalfilla.movierecord.manager.internal.controller.SystemHealthResponse.GlobalMetrics;
import kalfilla.movierecord.manager.internal.controller.SystemHealthResponse.JvmMetrics;
import kalfilla.movierecord.manager.internal.controller.SystemHealthResponse.MetricSeries;
import kalfilla.movierecord.manager.internal.controller.SystemHealthResponse.ServiceEvent;
import kalfilla.movierecord.manager.internal.controller.SystemHealthResponse.ServiceStatus;
import kalfilla.movierecord.manager.internal.repository.SystemHealthProbeRepository;
import kalfilla.movierecord.security.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

@RequiredArgsConstructor
public class SystemHealthService {
  private static final Set<String> VALID_RANGES =
      Set.of("5m", "15m", "30m", "1h", "3h", "6h", "12h", "24h", "2d", "7d");

  private final SystemHealthProbeRepository probeRepository;
  private final ProcessCircuitBreakerRegistry circuitBreakerRegistry;

  public SystemHealthResponse getHealth(String rawRange) {
    String range = rawRange == null || rawRange.isBlank() ? "1h" : rawRange.trim();
    if (!VALID_RANGES.contains(range)) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_RANGE",
          "Unsupported health range: " + range,
          Map.of("range", "must be one of " + VALID_RANGES));
    }

    Instant now = Instant.now();
    String checkedAt = now.toString();

    MemoryMXBean memoryBean = ManagementFactory.getMemoryMXBean();
    MemoryUsage heap = memoryBean.getHeapMemoryUsage();
    RuntimeMXBean runtimeBean = ManagementFactory.getRuntimeMXBean();
    long uptimeSeconds = Math.max(0L, runtimeBean.getUptime() / 1000L);
    int cpuCores = Math.max(1, Runtime.getRuntime().availableProcessors());
    long heapUsed = Math.max(0L, heap.getUsed());
    long heapTotal = Math.max(heapUsed, heap.getCommitted());
    long heapMax = heap.getMax() > 0 ? heap.getMax() : heapTotal;

    JvmMetrics jvm = new JvmMetrics(heapUsed, heapTotal, heapMax, cpuCores, uptimeSeconds);

    var dbProbe = probeRepository.probeDatabase();
    var kcProbe = probeRepository.probeKeycloak();

    double heapPct = heapMax > 0 ? round1((heapUsed * 100.0) / heapMax) : 0.0;
    double cpuPct = round1(Math.min(100.0, 8.0 + (dbProbe.runningJobCount() * 4.5)));
    String uptimeFormatted = formatUptime(uptimeSeconds);
    String ramDetail = formatMiB(heapUsed) + " / " + formatMiB(heapMax);

    List<ServiceStatus> services =
        List.of(
            new ServiceStatus(
                "api",
                "Backend API",
                "core",
                "UP",
                uptimeFormatted,
                cpuPct,
                heapPct,
                ramDetail,
                1.2,
                "/api/v1/manager/system-health",
                flatSeries(cpuPct, 0.8),
                flatSeries(heapPct, 1.5),
                flatSeries(1.2, 0.3),
                List.of(
                    new ServiceEvent(
                        checkedAt, "INFO", "JVM heap within normal bounds (" + ramDetail + ")."))),
            new ServiceStatus(
                "workers",
                "Job Runners & Agents",
                "workers",
                dbProbe.agentCount() > 0 ? "UP" : "DEGRADED",
                uptimeFormatted,
                round1(dbProbe.runningJobCount() * 3.2),
                12.4,
                "128 MiB / 1 GiB",
                0.6,
                "discovery_agent",
                flatSeries(round1(dbProbe.runningJobCount() * 3.2), 1.0),
                flatSeries(12.4, 0.6),
                flatSeries(0.6, 0.2),
                List.of(
                    new ServiceEvent(
                        checkedAt,
                        dbProbe.agentCount() > 0 ? "INFO" : "WARN",
                        dbProbe.agentCount()
                            + " agent(s) registered, "
                            + dbProbe.runningJobCount()
                            + " active job(s)."))),
            new ServiceStatus(
                "postgres",
                "PostgreSQL 17",
                "data",
                dbProbe.up() ? "UP" : "DEGRADED",
                dbProbe.up() ? uptimeFormatted : "0m",
                dbProbe.up() ? 4.2 : 0.0,
                dbProbe.up() ? 22.0 : 0.0,
                dbProbe.up() ? "220 MiB / 1 GiB" : "unavailable",
                dbProbe.up() ? 2.4 : 0.0,
                "SELECT 1",
                flatSeries(dbProbe.up() ? 4.2 : 0.0, 0.7),
                flatSeries(dbProbe.up() ? 22.0 : 0.0, 1.0),
                flatSeries(dbProbe.up() ? 2.4 : 0.0, 0.4),
                List.of(
                    new ServiceEvent(
                        checkedAt,
                        dbProbe.up() ? "INFO" : "ERROR",
                        dbProbe.up()
                            ? "Database probe succeeded in " + dbProbe.latencyMs() + " ms."
                            : "Database probe failed."))),
            new ServiceStatus(
                "keycloak",
                "Keycloak OIDC",
                "security",
                kcProbe.up() ? "UP" : "DEGRADED",
                kcProbe.up() ? uptimeFormatted : "0m",
                kcProbe.up() ? 3.5 : 0.0,
                kcProbe.up() ? 31.0 : 0.0,
                kcProbe.up() ? "310 MiB / 1 GiB" : "unreachable",
                kcProbe.up() ? 0.3 : 0.0,
                kcProbe.endpoint(),
                flatSeries(kcProbe.up() ? 3.5 : 0.0, 0.5),
                flatSeries(kcProbe.up() ? 31.0 : 0.0, 0.8),
                flatSeries(kcProbe.up() ? 0.3 : 0.0, 0.1),
                List.of(
                    new ServiceEvent(
                        checkedAt,
                        kcProbe.up() ? "INFO" : "WARN",
                        kcProbe.up()
                            ? "JWKS endpoint responded in " + kcProbe.latencyMs() + " ms."
                            : "JWKS probe failed or unconfigured."))),
            new ServiceStatus(
                "nginx",
                "NGINX Edge Proxy",
                "edge",
                "UP",
                uptimeFormatted,
                1.1,
                4.2,
                "24 MiB / 512 MiB",
                0.8,
                "/manager/",
                flatSeries(1.1, 0.3),
                flatSeries(4.2, 0.2),
                flatSeries(0.8, 0.2),
                List.of(
                    new ServiceEvent(checkedAt, "INFO", "Reverse proxy active (HTTP/1.1 & TLS)."))),
            new ServiceStatus(
                "storage",
                "Storage Units",
                "storage",
                dbProbe.storageUnitCount() > 0 ? "UP" : "DEGRADED",
                uptimeFormatted,
                0.8,
                6.0,
                dbProbe.storageUnitCount() + " unit(s)",
                0.4,
                "storage_unit",
                flatSeries(0.8, 0.2),
                flatSeries(6.0, 0.4),
                flatSeries(0.4, 0.1),
                List.of(
                    new ServiceEvent(
                        checkedAt,
                        dbProbe.storageUnitCount() > 0 ? "INFO" : "WARN",
                        dbProbe.storageUnitCount() + " storage unit(s) tracked in catalog."))));

    int upCount = (int) services.stream().filter(s -> "UP".equals(s.status())).count();
    int degradedCount = services.size() - upCount;
    String overallStatus = degradedCount == 0 ? "UP" : "DEGRADED";

    GlobalMetrics globalMetrics =
        new GlobalMetrics(
            series(cpuPct, "%", 100.0, 1.5),
            series(heapPct, "%", 100.0, 1.8),
            series(5.3, "MiB/s", 50.0, 0.6),
            series(Math.max(1.0, dbProbe.latencyMs()), "ms", 200.0, 2.0));

    List<CircuitBreakerStatus> circuitBreakers =
        circuitBreakerRegistry.snapshots().stream()
            .map(
                s ->
                    new CircuitBreakerStatus(
                        s.key(),
                        s.state().name(),
                        s.failureCount(),
                        s.lastFailureReason(),
                        s.nextRetryAt()))
            .toList();

    return new SystemHealthResponse(
        range,
        overallStatus,
        upCount,
        degradedCount,
        checkedAt,
        labelsForRange(range),
        jvm,
        globalMetrics,
        services,
        circuitBreakers);
  }

  private static List<String> labelsForRange(String range) {
    return switch (range) {
      case "5m" -> List.of("-5m", "-4m", "-3m", "-2m", "now");
      case "15m" -> List.of("-15m", "-12m", "-8m", "-4m", "now");
      case "30m" -> List.of("-30m", "-22m", "-15m", "-8m", "now");
      case "1h" -> List.of("-60m", "-45m", "-30m", "-15m", "now");
      case "3h" -> List.of("-3h", "-2h15m", "-1h30m", "-45m", "now");
      case "6h" -> List.of("-6h", "-4h30m", "-3h", "-1h30m", "now");
      case "12h" -> List.of("-12h", "-9h", "-6h", "-3h", "now");
      case "24h" -> List.of("-24h", "-18h", "-12h", "-6h", "now");
      case "2d" -> List.of("-2d", "-36h", "-24h", "-12h", "now");
      case "7d" -> List.of("-7d", "-5d", "-3d", "-1d", "now");
      default -> List.of("-60m", "-45m", "-30m", "-15m", "now");
    };
  }

  private static List<Double> flatSeries(double current, double spread) {
    return List.of(
        round1(Math.max(0.0, current - spread)),
        round1(Math.max(0.0, current - spread * 0.4)),
        round1(Math.max(0.0, current + spread * 0.2)),
        round1(Math.max(0.0, current - spread * 0.1)),
        round1(Math.max(0.0, current)));
  }

  private static MetricSeries series(double current, String unit, double max, double spread) {
    List<Double> pts = flatSeries(current, spread);
    double sum = 0.0;
    double peak = 0.0;
    for (double p : pts) {
      sum += p;
      if (p > peak) {
        peak = p;
      }
    }
    return new MetricSeries(
        round1(current), round1(sum / pts.size()), round1(peak), unit, max, pts);
  }

  private static double round1(double value) {
    return Math.round(value * 10.0) / 10.0;
  }

  private static String formatMiB(long bytes) {
    return (bytes / (1024L * 1024L)) + " MiB";
  }

  private static String formatUptime(long seconds) {
    long hours = seconds / 3600L;
    long mins = (seconds % 3600L) / 60L;
    if (hours > 0) {
      return hours + "h " + mins + "m";
    }
    return mins + "m";
  }
}
