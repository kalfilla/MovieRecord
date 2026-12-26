package kalfilla.movierecord.manager.internal.controller;

import java.util.List;

public record SystemHealthResponse(
    String range,
    String overallStatus,
    int upCount,
    int degradedCount,
    String checkedAt,
    List<String> labels,
    JvmMetrics jvm,
    GlobalMetrics globalMetrics,
    List<ServiceStatus> services) {

  public record JvmMetrics(
      long heapUsedBytes,
      long heapTotalBytes,
      long heapMaxBytes,
      int cpuCores,
      long uptimeSeconds) {}

  public record MetricSeries(
      double current, double avg, double peak, String unit, double max, List<Double> points) {}

  public record GlobalMetrics(
      MetricSeries cpu, MetricSeries ram, MetricSeries io, MetricSeries latency) {}

  public record ServiceEvent(String timestamp, String level, String message) {}

  public record ServiceStatus(
      String id,
      String name,
      String category,
      String status,
      String uptime,
      double cpuPct,
      double ramPct,
      String ramDetail,
      double ioMiBps,
      String probeEndpoint,
      List<Double> cpuSeries,
      List<Double> ramSeries,
      List<Double> ioSeries,
      List<ServiceEvent> events) {}
}
