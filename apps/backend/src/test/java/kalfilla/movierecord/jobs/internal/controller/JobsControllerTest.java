package kalfilla.movierecord.jobs.internal.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import kalfilla.movierecord.jobs.ProcessCircuitBreakerRegistry;
import kalfilla.movierecord.jobs.internal.repository.JobsRepository;
import kalfilla.movierecord.jobs.internal.service.JobsService;
import kalfilla.movierecord.security.ApiException;
import kalfilla.movierecord.security.GlobalProblemDetailHandler;
import kalfilla.movierecord.security.IdentityVerifier;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class JobsControllerTest {
  private static final String AUTH = "Bearer synthetic-admin-token";

  private final IdentityVerifier identity = mock(IdentityVerifier.class);
  private final JobsRepository repository = mock(JobsRepository.class);
  private final ProcessCircuitBreakerRegistry circuitBreakers = new ProcessCircuitBreakerRegistry();
  private final JobsService service = new JobsService(repository, circuitBreakers);
  private final MockMvc mockMvc =
      MockMvcBuilders.standaloneSetup(
              new JobsController(identity, service),
              new NormalizationController(identity, service),
              new CircuitBreakersController(identity, service))
          .setControllerAdvice(new GlobalProblemDetailHandler())
          .build();

  @Test
  void rejectsNonAdminOnJobsAdminEndpoints() throws Exception {
    String devAuth = "Bearer synthetic-dev-token";
    doThrow(
            new ApiException(
                HttpStatus.FORBIDDEN, "FORBIDDEN", "Catalog administrator role required", Map.of()))
        .when(identity)
        .requireCatalogAdmin(devAuth);

    for (String path : new String[] {"/api/v1/jobs", "/api/v1/jobs/normalization"}) {
      mockMvc
          .perform(get(path).header("Authorization", devAuth))
          .andExpect(status().isForbidden())
          .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
          .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }
  }

  @Test
  void validatesCreateJobProcessTypeIdempotencyAndCircuitBreaker() throws Exception {
    mockMvc
        .perform(
            post("/api/v1/jobs")
                .header("Authorization", AUTH)
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    "{\"jobType\":\"STORAGE_SCAN\",\"payloadJson\":\"{}\",\"idempotencyKey\":\"scan-1\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.jobType").value("STORAGE_SCAN"))
        .andExpect(jsonPath("$.status").value("QUEUED"));
    verify(repository).createJob(any(), anyString(), anyString(), anyString(), any());

    mockMvc
        .perform(
            post("/api/v1/jobs")
                .header("Authorization", AUTH)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"jobType\":\"UNKNOWN_PROCESS\"}"))
        .andExpect(status().isBadRequest())
        .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
        .andExpect(jsonPath("$.code").value("INVALID_JOB_TYPE"));

    circuitBreakers.recordFailure("STORAGE_MOVE", "io-err-1");
    circuitBreakers.recordFailure("STORAGE_MOVE", "io-err-2");
    circuitBreakers.recordFailure("STORAGE_MOVE", "io-err-3");

    mockMvc
        .perform(
            post("/api/v1/jobs")
                .header("Authorization", AUTH)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"jobType\":\"STORAGE_MOVE\"}"))
        .andExpect(status().isServiceUnavailable())
        .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
        .andExpect(jsonPath("$.code").value("CIRCUIT_BREAKER_OPEN"));
  }

  @Test
  void cancelsAndRetriesJobsWithNotFoundHandling() throws Exception {
    UUID jobId = UUID.randomUUID();
    UUID missingId = UUID.randomUUID();
    var queuedJob = new JobsRepository.JobRow(jobId, "STORAGE_SCAN", "QUEUED", 0, null, 1L);
    var cancelledJob = new JobsRepository.JobRow(jobId, "STORAGE_SCAN", "CANCELLED", 0, null, 1L);
    var retriedJob = new JobsRepository.JobRow(jobId, "STORAGE_SCAN", "QUEUED", 0, null, 2L);

    when(repository.findJob(missingId)).thenReturn(Optional.empty());
    when(repository.findJob(jobId))
        .thenReturn(Optional.of(queuedJob))
        .thenReturn(Optional.of(cancelledJob));
    when(repository.cancelJob(jobId)).thenReturn(1);

    mockMvc
        .perform(post("/api/v1/jobs/{id}/cancel", jobId).header("Authorization", AUTH))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.status").value("CANCELLED"));

    mockMvc
        .perform(post("/api/v1/jobs/{id}/cancel", missingId).header("Authorization", AUTH))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("JOB_NOT_FOUND"));

    when(repository.findJob(jobId))
        .thenReturn(Optional.of(cancelledJob))
        .thenReturn(Optional.of(retriedJob));
    when(repository.retryJob(jobId)).thenReturn(1);

    mockMvc
        .perform(post("/api/v1/jobs/{id}/retry", jobId).header("Authorization", AUTH))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.status").value("QUEUED"))
        .andExpect(jsonPath("$.fencingToken").value(2));

    mockMvc
        .perform(post("/api/v1/jobs/{id}/retry", missingId).header("Authorization", AUTH))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("JOB_NOT_FOUND"));
  }

  @Test
  void listsAndResetsCircuitBreakers() throws Exception {
    circuitBreakers.recordFailure("LOG_PURGE", "err-1");
    circuitBreakers.recordFailure("LOG_PURGE", "err-2");
    circuitBreakers.recordFailure("LOG_PURGE", "err-3");

    mockMvc
        .perform(get("/api/v1/circuit-breakers").header("Authorization", AUTH))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].key").value("LOG_PURGE"))
        .andExpect(jsonPath("$[0].state").value("OPEN"))
        .andExpect(jsonPath("$[0].failureCount").value(3));

    mockMvc
        .perform(
            post("/api/v1/circuit-breakers/{key}/reset", "LOG_PURGE").header("Authorization", AUTH))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.key").value("LOG_PURGE"))
        .andExpect(jsonPath("$.state").value("CLOSED"))
        .andExpect(jsonPath("$.failureCount").value(0));
  }

  @Test
  void returnsNotFoundForUnknownNormalizationQuarantineId() throws Exception {
    UUID id = UUID.randomUUID();
    when(repository.quarantineItem(id)).thenReturn(0);

    mockMvc
        .perform(
            post("/api/v1/jobs/normalization/{id}/quarantine", id).header("Authorization", AUTH))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("NORMALIZATION_ITEM_NOT_FOUND"));
  }

  @Test
  void rejectsMalformedJobPayloadAndRecoversFromDuplicateIdempotencyKeyRace() throws Exception {
    mockMvc
        .perform(
            post("/api/v1/jobs")
                .header("Authorization", AUTH)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"jobType\":\"STORAGE_SCAN\",\"payloadJson\":\"{invalid-json\"}"))
        .andExpect(status().isBadRequest())
        .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
        .andExpect(jsonPath("$.code").value("INVALID_PAYLOAD"));
    verify(repository, never()).createJob(any(), anyString(), anyString(), any(), any());

    UUID existingId = UUID.randomUUID();
    var existingJob = new JobsRepository.JobRow(existingId, "STORAGE_SCAN", "QUEUED", 0, null, 1L);
    when(repository.findJobByIdempotencyKey("race-key"))
        .thenReturn(Optional.empty())
        .thenReturn(Optional.of(existingJob));
    doThrow(new DuplicateKeyException("duplicate idempotency_key"))
        .when(repository)
        .createJob(any(), eq("STORAGE_SCAN"), eq("{}"), eq("race-key"), isNull());

    mockMvc
        .perform(
            post("/api/v1/jobs")
                .header("Authorization", AUTH)
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    "{\"jobType\":\"STORAGE_SCAN\",\"payloadJson\":\"{}\",\"idempotencyKey\":\"race-key\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.id").value(existingId.toString()))
        .andExpect(jsonPath("$.status").value("QUEUED"));
  }

  @Test
  void rejectsUnknownCircuitBreakerKeyOnReset() throws Exception {
    mockMvc
        .perform(
            post("/api/v1/circuit-breakers/{key}/reset", "UNKNOWN_BREAKER")
                .header("Authorization", AUTH))
        .andExpect(status().isBadRequest())
        .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
        .andExpect(jsonPath("$.code").value("INVALID_CIRCUIT_BREAKER_KEY"));
  }
}
