package kalfilla.movierecord.jobs.internal.controller;

import io.swagger.v3.oas.annotations.Operation;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import kalfilla.movierecord.jobs.internal.service.JobsService;
import kalfilla.movierecord.security.ApiException;
import kalfilla.movierecord.security.IdentityVerifier;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/jobs")
@RequiredArgsConstructor
public class JobsController {
  private final IdentityVerifier identity;
  private final JobsService service;

  public record CreateJobRequest(
      String jobType, String payloadJson, String idempotencyKey, UUID parentJobId) {}

  public record JobResponse(
      UUID id,
      String jobType,
      String status,
      int progressPct,
      String leaseOwner,
      long fencingToken) {}

  @Operation(summary = "List durable jobs")
  @GetMapping
  public List<JobResponse> jobs(
      @RequestHeader(value = "Authorization", required = false) String auth) {
    identity.requireCatalogAdmin(auth);
    return service.jobs().stream()
        .map(
            j ->
                new JobResponse(
                    j.id(),
                    j.jobType(),
                    j.status(),
                    j.progressPct(),
                    j.leaseOwner(),
                    j.fencingToken()))
        .toList();
  }

  @Operation(summary = "Enqueue a durable job validated against process type and circuit breaker")
  @PostMapping
  public JobResponse createJob(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @RequestBody(required = false) CreateJobRequest request) {
    identity.requireCatalogAdmin(auth);
    if (request == null) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_JOB_TYPE",
          "Job request body must not be null",
          Map.of("jobType", "must not be null"));
    }
    var job =
        service.createJob(
            request.jobType(),
            request.payloadJson(),
            request.idempotencyKey(),
            request.parentJobId());
    return new JobResponse(
        job.id(),
        job.jobType(),
        job.status(),
        job.progressPct(),
        job.leaseOwner(),
        job.fencingToken());
  }

  @Operation(summary = "Cancel a pending, queued, or running durable job")
  @PostMapping("/{id}/cancel")
  public JobResponse cancelJob(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @PathVariable UUID id) {
    identity.requireCatalogAdmin(auth);
    var job = service.cancelJob(id);
    return new JobResponse(
        job.id(),
        job.jobType(),
        job.status(),
        job.progressPct(),
        job.leaseOwner(),
        job.fencingToken());
  }

  @Operation(summary = "Retry a failed or cancelled durable job")
  @PostMapping("/{id}/retry")
  public JobResponse retryJob(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @PathVariable UUID id) {
    identity.requireCatalogAdmin(auth);
    var job = service.retryJob(id);
    return new JobResponse(
        job.id(),
        job.jobType(),
        job.status(),
        job.progressPct(),
        job.leaseOwner(),
        job.fencingToken());
  }
}
