package kalfilla.movierecord.manager.internal.controller;

import io.swagger.v3.oas.annotations.Operation;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import kalfilla.movierecord.manager.ManagerApiException;
import kalfilla.movierecord.manager.internal.service.ManagerDomainService;
import kalfilla.movierecord.manager.internal.service.ManagerIdentity;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/manager")
@RequiredArgsConstructor
public class ManagerDomainController {
  private static final String X_CONTENT_TYPE_OPTIONS = "X-Content-Type-Options";

  private final ManagerIdentity identity;
  private final ManagerDomainService service;

  public record MoveRequest(
      UUID sourceUnitId, UUID targetUnitId, String sourcePath, String targetPath) {}

  public record MovePlanResponse(UUID id, String mode, String status) {}

  public record StorageUnitResponse(
      UUID id,
      String code,
      String label,
      String mountPath,
      String accessMode,
      String status,
      Long totalBytes,
      Long freeBytes) {}

  public record DiscoveryAgentResponse(
      UUID id,
      String name,
      String hostLabel,
      boolean allowMutations,
      String status,
      String allowedRootsJson,
      Instant lastHeartbeatAt) {}

  public record AgentHeartbeatResponse(UUID id, String status) {}

  public record CreateJobRequest(
      String jobType, String payloadJson, String idempotencyKey, UUID parentJobId) {}

  public record JobResponse(
      UUID id,
      String jobType,
      String status,
      int progressPct,
      String leaseOwner,
      long fencingToken) {}

  public record NormalizationItemResponse(
      UUID id,
      UUID jobId,
      String originalPath,
      String proposedPath,
      String ruleSource,
      String blockedReason,
      String quarantineState,
      boolean reviewed) {}

  public record QuarantineResponse(UUID id, String quarantineState) {}

  public record MasterEntryResponse(UUID id, String category, String code, String label) {}

  public record LibraryResponse(
      UUID id, String code, String name, String catalogProfile, int pendingProposals) {}

  public record ProposalResponse(
      UUID id,
      UUID libraryId,
      String libraryCode,
      String title,
      String sourcePath,
      String status) {}

  public record ProposalDecisionResponse(UUID id, String status) {}

  public record CollectionResponse(
      UUID id, String ownerSubject, String name, String tier, int revisionNumber) {}

  public record CollectionPublishResponse(UUID id, int revisionNumber) {}

  public record ViewerProfileResponse(
      UUID id, String displayName, String avatar, boolean kidsMode, boolean pinProtected) {}

  public record ViewerMediaResponse(
      UUID id,
      String title,
      String mediaKind,
      String mimeType,
      String summary,
      String inlineContent) {}

  public record CircuitBreakerResponse(
      String key, String state, int failureCount, String lastFailureReason, Instant nextRetryAt) {}

  @Operation(summary = "List registered storage units")
  @GetMapping("/storage/units")
  public List<StorageUnitResponse> storageUnits(
      @RequestHeader(value = "Authorization", required = false) String auth) {
    identity.requireCatalogAdmin(auth);
    return service.storageUnits().stream()
        .map(
            u ->
                new StorageUnitResponse(
                    u.id(),
                    u.code(),
                    u.label(),
                    u.mountPath(),
                    u.accessMode(),
                    u.status(),
                    u.totalBytes(),
                    u.freeBytes()))
        .toList();
  }

  @Operation(summary = "Plan a safe storage move or copy operation")
  @PostMapping("/storage/moves")
  public MovePlanResponse planMove(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @RequestBody(required = false) MoveRequest request) {
    identity.requireCatalogAdmin(auth);
    if (request == null) {
      throw new ManagerApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_MOVE_REQUEST",
          "Move request body must not be null",
          Map.of());
    }
    var result =
        service.planMove(
            request.sourceUnitId(),
            request.targetUnitId(),
            request.sourcePath(),
            request.targetPath());
    return new MovePlanResponse(result.id(), result.mode(), result.status());
  }

  @Operation(summary = "List discovery agents")
  @GetMapping("/agents")
  public List<DiscoveryAgentResponse> agents(
      @RequestHeader(value = "Authorization", required = false) String auth) {
    identity.requireCatalogAdmin(auth);
    return service.agents().stream()
        .map(
            a ->
                new DiscoveryAgentResponse(
                    a.id(),
                    a.name(),
                    a.hostLabel(),
                    a.allowMutations(),
                    a.status(),
                    a.allowedRootsJson(),
                    a.lastHeartbeatAt()))
        .toList();
  }

  @Operation(summary = "Record a discovery agent heartbeat")
  @PostMapping("/agents/{id}/heartbeat")
  public AgentHeartbeatResponse heartbeat(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @PathVariable UUID id) {
    identity.requireCatalogAdmin(auth);
    service.recordAgentHeartbeat(id);
    return new AgentHeartbeatResponse(id, "ONLINE");
  }

  @Operation(summary = "List durable jobs")
  @GetMapping("/jobs")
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
  @PostMapping("/jobs")
  public JobResponse createJob(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @RequestBody(required = false) CreateJobRequest request) {
    identity.requireCatalogAdmin(auth);
    if (request == null) {
      throw new ManagerApiException(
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
  @PostMapping("/jobs/{id}/cancel")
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
  @PostMapping("/jobs/{id}/retry")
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

  @Operation(summary = "List normalization plan items")
  @GetMapping("/jobs/normalization")
  public List<NormalizationItemResponse> normalization(
      @RequestHeader(value = "Authorization", required = false) String auth) {
    identity.requireCatalogAdmin(auth);
    return service.normalizationItems().stream()
        .map(
            item ->
                new NormalizationItemResponse(
                    item.id(),
                    item.jobId(),
                    item.originalPath(),
                    item.proposedPath(),
                    item.ruleSource(),
                    item.blockedReason(),
                    item.quarantineState(),
                    item.reviewed()))
        .toList();
  }

  @Operation(summary = "Quarantine a normalization plan item")
  @PostMapping("/jobs/normalization/{itemId}/quarantine")
  public QuarantineResponse quarantine(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @PathVariable UUID itemId) {
    identity.requireCatalogAdmin(auth);
    service.quarantineItem(itemId);
    return new QuarantineResponse(itemId, "QUARANTINE");
  }

  @Operation(summary = "List catalog master entries")
  @GetMapping("/masters")
  public List<MasterEntryResponse> masters(
      @RequestHeader(value = "Authorization", required = false) String auth) {
    identity.requireCatalogAdmin(auth);
    return service.masters().stream()
        .map(m -> new MasterEntryResponse(m.id(), m.category(), m.code(), m.label()))
        .toList();
  }

  @Operation(summary = "List catalog libraries")
  @GetMapping("/libraries")
  public List<LibraryResponse> libraries(
      @RequestHeader(value = "Authorization", required = false) String auth) {
    identity.requireCatalogAdmin(auth);
    return service.libraries().stream()
        .map(
            l ->
                new LibraryResponse(
                    l.id(), l.code(), l.name(), l.catalogProfile(), l.pendingProposals()))
        .toList();
  }

  @Operation(summary = "List library ingestion proposals")
  @GetMapping("/libraries/proposals")
  public List<ProposalResponse> proposals(
      @RequestHeader(value = "Authorization", required = false) String auth) {
    identity.requireCatalogAdmin(auth);
    return service.proposals().stream()
        .map(
            p ->
                new ProposalResponse(
                    p.id(), p.libraryId(), p.libraryCode(), p.title(), p.sourcePath(), p.status()))
        .toList();
  }

  @Operation(summary = "Approve or reject a pending library ingestion proposal")
  @PostMapping("/libraries/proposals/{id}/{decision}")
  public ProposalDecisionResponse decideProposal(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @PathVariable UUID id,
      @PathVariable String decision) {
    identity.requireCatalogAdmin(auth);
    String status = service.decideProposal(id, decision);
    return new ProposalDecisionResponse(id, status);
  }

  @Operation(summary = "List collections visible to the authenticated user")
  @GetMapping("/collections")
  public List<CollectionResponse> collections(
      @RequestHeader(value = "Authorization", required = false) String auth) {
    var claims = identity.requireIdentity(auth);
    return service.collections(claims.getSubject(), identity.isAdmin(claims)).stream()
        .map(
            c ->
                new CollectionResponse(
                    c.id(), c.ownerSubject(), c.name(), c.tier(), c.revisionNumber()))
        .toList();
  }

  @Operation(summary = "Publish a new immutable revision of a collection")
  @PostMapping("/collections/{id}/publish")
  public CollectionPublishResponse publishCollection(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @PathVariable UUID id) {
    var claims = identity.requireIdentity(auth);
    int rev = service.publishCollection(id, claims.getSubject(), identity.isAdmin(claims));
    return new CollectionPublishResponse(id, rev);
  }

  @Operation(summary = "List viewer profiles visible to the authenticated user")
  @GetMapping("/viewer-profiles")
  public List<ViewerProfileResponse> viewerProfiles(
      @RequestHeader(value = "Authorization", required = false) String auth) {
    var claims = identity.requireIdentity(auth);
    return service.viewerProfiles(claims.getSubject(), identity.isAdmin(claims)).stream()
        .map(
            p ->
                new ViewerProfileResponse(
                    p.id(), p.displayName(), p.avatar(), p.kidsMode(), p.pinProtected()))
        .toList();
  }

  @Operation(summary = "List synthetic viewer media items")
  @GetMapping("/viewer/items")
  public List<ViewerMediaResponse> viewerItems(
      @RequestHeader(value = "Authorization", required = false) String auth) {
    identity.requireIdentity(auth);
    return service.viewerItems().stream()
        .map(
            item ->
                new ViewerMediaResponse(
                    item.id(),
                    item.title(),
                    item.mediaKind(),
                    item.mimeType(),
                    item.summary(),
                    item.inlineContent()))
        .toList();
  }

  @Operation(summary = "Stream a synthetic viewer media item with HTTP Range support")
  @GetMapping("/viewer/items/{id}/stream")
  public ResponseEntity<byte[]> streamViewerItem(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @RequestHeader(value = HttpHeaders.RANGE, required = false) String rangeHeader,
      @PathVariable UUID id) {
    identity.requireIdentity(auth);
    var slice = service.prepareViewerStream(id, rangeHeader);
    if (slice.partial()) {
      return ResponseEntity.status(HttpStatus.PARTIAL_CONTENT)
          .contentType(slice.contentType())
          .header(HttpHeaders.ACCEPT_RANGES, "bytes")
          .header(
              HttpHeaders.CONTENT_RANGE,
              "bytes " + slice.start() + "-" + slice.end() + "/" + slice.totalLength())
          .header(X_CONTENT_TYPE_OPTIONS, "nosniff")
          .body(slice.body());
    }
    return ResponseEntity.ok()
        .contentType(slice.contentType())
        .header(HttpHeaders.ACCEPT_RANGES, "bytes")
        .header(X_CONTENT_TYPE_OPTIONS, "nosniff")
        .body(slice.body());
  }

  @Operation(summary = "Inspect process circuit breaker snapshots")
  @GetMapping("/circuit-breakers")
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
  @PostMapping("/circuit-breakers/{key}/reset")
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
