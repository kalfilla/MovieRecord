package kalfilla.movierecord.jobs.internal.service;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import kalfilla.movierecord.jobs.JobProcessType;
import kalfilla.movierecord.jobs.ProcessCircuitBreakerRegistry;
import kalfilla.movierecord.jobs.internal.repository.JobsRepository;
import kalfilla.movierecord.security.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.json.JsonMapper;

@RequiredArgsConstructor
public class JobsService {
  private static final int MAX_IDEMPOTENCY_KEY_LENGTH = 128;
  private static final JsonMapper JSON_MAPPER = JsonMapper.builder().build();

  private final JobsRepository repository;
  private final ProcessCircuitBreakerRegistry circuitBreakerRegistry;

  public List<JobsRepository.JobRow> jobs() {
    return repository.findJobs();
  }

  public JobsRepository.JobRow createJob(
      String jobType, String payloadJson, String idempotencyKey, UUID parentJobId) {
    JobProcessType processType =
        JobProcessType.fromCode(jobType)
            .orElseThrow(
                () ->
                    new ApiException(
                        HttpStatus.BAD_REQUEST,
                        "INVALID_JOB_TYPE",
                        "Unsupported job process type",
                        Map.of("jobType", "must be a valid JobProcessType")));

    String normalizedKey = normalizeIdempotencyKey(idempotencyKey);
    if (normalizedKey != null) {
      var existing = repository.findJobByIdempotencyKey(normalizedKey);
      if (existing.isPresent()) {
        return existing.get();
      }
    }

    String breakerKey = processType.name();
    if (!circuitBreakerRegistry.allowRequest(breakerKey)) {
      throw new ApiException(
          HttpStatus.SERVICE_UNAVAILABLE,
          "CIRCUIT_BREAKER_OPEN",
          "Circuit breaker is open for process " + breakerKey,
          Map.of("jobType", breakerKey));
    }

    UUID id = UUID.randomUUID();
    String safePayload = validatePayloadJson(payloadJson);
    try {
      repository.createJob(id, breakerKey, safePayload, normalizedKey, parentJobId);
    } catch (DuplicateKeyException ex) {
      if (normalizedKey != null) {
        return repository.findJobByIdempotencyKey(normalizedKey).orElseThrow(() -> ex);
      }
      throw ex;
    }
    return new JobsRepository.JobRow(id, breakerKey, "QUEUED", 0, null, 1L);
  }

  public JobsRepository.JobRow cancelJob(UUID id) {
    var existing =
        repository
            .findJob(id)
            .orElseThrow(
                () -> new ApiException(HttpStatus.NOT_FOUND, "JOB_NOT_FOUND", "Job not found"));
    if (repository.cancelJob(id) == 0) {
      throw new ApiException(
          HttpStatus.CONFLICT,
          "JOB_STATE_CONFLICT",
          "Job cannot be cancelled in its current state",
          Map.of("status", existing.status()));
    }
    return repository
        .findJob(id)
        .orElse(
            new JobsRepository.JobRow(
                existing.id(),
                existing.jobType(),
                "CANCELLED",
                existing.progressPct(),
                existing.leaseOwner(),
                existing.fencingToken()));
  }

  public JobsRepository.JobRow retryJob(UUID id) {
    var existing =
        repository
            .findJob(id)
            .orElseThrow(
                () -> new ApiException(HttpStatus.NOT_FOUND, "JOB_NOT_FOUND", "Job not found"));
    if (repository.retryJob(id) == 0) {
      throw new ApiException(
          HttpStatus.CONFLICT,
          "JOB_STATE_CONFLICT",
          "Only FAILED or CANCELLED jobs can be retried",
          Map.of("status", existing.status()));
    }
    return repository
        .findJob(id)
        .orElse(
            new JobsRepository.JobRow(
                existing.id(), existing.jobType(), "QUEUED", 0, null, existing.fencingToken() + 1));
  }

  public List<JobsRepository.NormalizationItemRow> normalizationItems() {
    return repository.findNormalizationItems();
  }

  public void quarantineItem(UUID itemId) {
    if (repository.quarantineItem(itemId) == 0) {
      throw new ApiException(
          HttpStatus.NOT_FOUND, "NORMALIZATION_ITEM_NOT_FOUND", "Normalization item not found");
    }
  }

  public List<ProcessCircuitBreakerRegistry.Snapshot> circuitBreakers() {
    return circuitBreakerRegistry.snapshots();
  }

  public ProcessCircuitBreakerRegistry.Snapshot resetCircuitBreaker(String key) {
    if (key == null || key.isBlank()) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_CIRCUIT_BREAKER_KEY",
          "Circuit breaker key must not be blank",
          Map.of("key", "must not be blank"));
    }
    String normalized = key.trim();
    String targetKey;
    if (circuitBreakerRegistry.containsKey(normalized)) {
      targetKey = normalized;
    } else {
      targetKey =
          JobProcessType.fromCode(normalized)
              .map(Enum::name)
              .orElseThrow(
                  () ->
                      new ApiException(
                          HttpStatus.BAD_REQUEST,
                          "INVALID_CIRCUIT_BREAKER_KEY",
                          "Unknown circuit breaker key: " + normalized,
                          Map.of("key", "must match an existing breaker or JobProcessType")));
    }
    circuitBreakerRegistry.reset(targetKey);
    return circuitBreakerRegistry.snapshots().stream()
        .filter(snapshot -> snapshot.key().equals(targetKey))
        .findFirst()
        .orElse(
            new ProcessCircuitBreakerRegistry.Snapshot(
                targetKey, ProcessCircuitBreakerRegistry.State.CLOSED, 0, null, null));
  }

  private static String validatePayloadJson(String payloadJson) {
    if (payloadJson == null || payloadJson.isBlank()) {
      return "{}";
    }
    try {
      JSON_MAPPER.readTree(payloadJson);
      return payloadJson;
    } catch (JacksonException ex) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_PAYLOAD",
          "Job payloadJson must be valid JSON",
          Map.of("payloadJson", "malformed JSON"));
    }
  }

  private static String normalizeIdempotencyKey(String rawKey) {
    if (rawKey == null || rawKey.isBlank()) {
      return null;
    }
    String trimmed = rawKey.trim();
    if (trimmed.length() > MAX_IDEMPOTENCY_KEY_LENGTH) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_IDEMPOTENCY_KEY",
          "idempotencyKey must not exceed " + MAX_IDEMPOTENCY_KEY_LENGTH + " characters",
          Map.of("idempotencyKey", "too long"));
    }
    return trimmed;
  }
}
