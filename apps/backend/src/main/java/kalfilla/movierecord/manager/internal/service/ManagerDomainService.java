package kalfilla.movierecord.manager.internal.service;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;
import kalfilla.movierecord.manager.ManagerApiException;
import kalfilla.movierecord.manager.internal.repository.ManagerDomainRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.transaction.annotation.Transactional;

@RequiredArgsConstructor
public class ManagerDomainService {
  private static final Pattern RESERVED_WINDOWS_NAME =
      Pattern.compile("^(?i)(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$");
  private static final Pattern PATH_SEPARATOR = Pattern.compile("[\\\\/]");
  private static final int MAX_IDEMPOTENCY_KEY_LENGTH = 128;

  private final ManagerDomainRepository repository;
  private final ProcessCircuitBreakerRegistry circuitBreakerRegistry;

  public record MovePlanResult(UUID id, String mode, String status) {}

  public record StreamSlice(
      MediaType contentType, byte[] body, boolean partial, int start, int end, int totalLength) {}

  public List<ManagerDomainRepository.StorageUnitRow> storageUnits() {
    return repository.findStorageUnits();
  }

  public MovePlanResult planMove(
      UUID sourceUnitId, UUID targetUnitId, String sourcePath, String targetPath) {
    if (sourceUnitId == null) {
      throw new ManagerApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_MOVE_REQUEST",
          "sourceUnitId must not be null",
          Map.of("sourceUnitId", "must not be null"));
    }
    if (targetUnitId == null) {
      throw new ManagerApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_MOVE_REQUEST",
          "targetUnitId must not be null",
          Map.of("targetUnitId", "must not be null"));
    }
    validateMovePath(sourcePath, "sourcePath");
    validateMovePath(targetPath, "targetPath");
    var source =
        repository
            .findStorageUnit(sourceUnitId)
            .orElseThrow(
                () ->
                    new ManagerApiException(
                        HttpStatus.NOT_FOUND, "UNIT_NOT_FOUND", "Source unit not found", Map.of()));
    var target =
        repository
            .findStorageUnit(targetUnitId)
            .orElseThrow(
                () ->
                    new ManagerApiException(
                        HttpStatus.NOT_FOUND, "UNIT_NOT_FOUND", "Target unit not found", Map.of()));
    if (target.freeBytes() == null) {
      throw new ManagerApiException(
          HttpStatus.BAD_REQUEST,
          "TARGET_QUOTA_UNKNOWN",
          "Target free quota is unknown; cross-volume move blocked",
          Map.of("targetUnitId", "freeBytes must be known"));
    }
    String mode = "RO".equals(source.accessMode()) ? "COPY_ONLY" : "MOVE";
    UUID id = UUID.randomUUID();
    repository.recordMovePlan(id, source.id(), target.id(), sourcePath, targetPath, mode);
    return new MovePlanResult(id, mode, "PLANNED");
  }

  public List<ManagerDomainRepository.DiscoveryAgentRow> agents() {
    return repository.findAgents();
  }

  public void recordAgentHeartbeat(UUID id) {
    if (repository.recordHeartbeat(id) == 0) {
      throw new ManagerApiException(
          HttpStatus.NOT_FOUND, "AGENT_NOT_FOUND", "Discovery agent not found", Map.of());
    }
  }

  public List<ManagerDomainRepository.JobRow> jobs() {
    return repository.findJobs();
  }

  public ManagerDomainRepository.JobRow createJob(
      String jobType, String payloadJson, String idempotencyKey, UUID parentJobId) {
    JobProcessType processType =
        JobProcessType.fromCode(jobType)
            .orElseThrow(
                () ->
                    new ManagerApiException(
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
      throw new ManagerApiException(
          HttpStatus.SERVICE_UNAVAILABLE,
          "CIRCUIT_BREAKER_OPEN",
          "Circuit breaker is open for process " + breakerKey,
          Map.of("jobType", breakerKey));
    }

    UUID id = UUID.randomUUID();
    String safePayload = (payloadJson == null || payloadJson.isBlank()) ? "{}" : payloadJson;
    repository.createJob(id, breakerKey, safePayload, normalizedKey, parentJobId);
    return new ManagerDomainRepository.JobRow(id, breakerKey, "QUEUED", 0, null, 1L);
  }

  public ManagerDomainRepository.JobRow cancelJob(UUID id) {
    var existing =
        repository
            .findJob(id)
            .orElseThrow(
                () ->
                    new ManagerApiException(
                        HttpStatus.NOT_FOUND, "JOB_NOT_FOUND", "Job not found", Map.of()));
    if (repository.cancelJob(id) == 0) {
      throw new ManagerApiException(
          HttpStatus.CONFLICT,
          "JOB_STATE_CONFLICT",
          "Job cannot be cancelled in its current state",
          Map.of("status", existing.status()));
    }
    return repository
        .findJob(id)
        .orElse(
            new ManagerDomainRepository.JobRow(
                existing.id(),
                existing.jobType(),
                "CANCELLED",
                existing.progressPct(),
                existing.leaseOwner(),
                existing.fencingToken()));
  }

  public ManagerDomainRepository.JobRow retryJob(UUID id) {
    var existing =
        repository
            .findJob(id)
            .orElseThrow(
                () ->
                    new ManagerApiException(
                        HttpStatus.NOT_FOUND, "JOB_NOT_FOUND", "Job not found", Map.of()));
    if (repository.retryJob(id) == 0) {
      throw new ManagerApiException(
          HttpStatus.CONFLICT,
          "JOB_STATE_CONFLICT",
          "Only FAILED or CANCELLED jobs can be retried",
          Map.of("status", existing.status()));
    }
    return repository
        .findJob(id)
        .orElse(
            new ManagerDomainRepository.JobRow(
                existing.id(), existing.jobType(), "QUEUED", 0, null, existing.fencingToken() + 1));
  }

  public List<ManagerDomainRepository.NormalizationItemRow> normalizationItems() {
    return repository.findNormalizationItems();
  }

  public void quarantineItem(UUID itemId) {
    if (repository.quarantineItem(itemId) == 0) {
      throw new ManagerApiException(
          HttpStatus.NOT_FOUND,
          "NORMALIZATION_ITEM_NOT_FOUND",
          "Normalization item not found",
          Map.of());
    }
  }

  public List<ManagerDomainRepository.MasterEntryRow> masters() {
    return repository.findMasters();
  }

  public List<ManagerDomainRepository.LibraryRow> libraries() {
    return repository.findLibraries();
  }

  public List<ManagerDomainRepository.ProposalRow> proposals() {
    return repository.findProposals();
  }

  public String decideProposal(UUID id, String decision) {
    String status =
        switch (decision) {
          case "approve" -> "APPROVED";
          case "reject" -> "REJECTED";
          default ->
              throw new ManagerApiException(
                  HttpStatus.BAD_REQUEST,
                  "INVALID_DECISION",
                  "Decision must be 'approve' or 'reject'",
                  Map.of("decision", "must be 'approve' or 'reject'"));
        };
    if (repository.decideProposal(id, status) == 0) {
      var existing = repository.findProposal(id);
      if (existing.isPresent()) {
        throw new ManagerApiException(
            HttpStatus.CONFLICT,
            "PROPOSAL_ALREADY_DECIDED",
            "Proposal has already been decided",
            Map.of("status", existing.get().status()));
      }
      throw new ManagerApiException(
          HttpStatus.NOT_FOUND, "PROPOSAL_NOT_FOUND", "Proposal not found", Map.of());
    }
    return status;
  }

  public List<ManagerDomainRepository.CollectionRow> collections(String subject, boolean isAdmin) {
    if (isAdmin) {
      return repository.findCollections();
    }
    return repository.findCollectionsForSubject(subject);
  }

  @Transactional
  public int publishCollection(UUID id, String subject, boolean isAdmin) {
    var collection =
        repository
            .findCollection(id)
            .orElseThrow(
                () ->
                    new ManagerApiException(
                        HttpStatus.NOT_FOUND,
                        "COLLECTION_NOT_FOUND",
                        "Collection not found",
                        Map.of()));
    boolean authorized =
        isAdmin
            || subject.equals(collection.ownerSubject())
            || repository.hasCollectionWriteAccess(id, subject);
    if (!authorized) {
      throw new ManagerApiException(
          HttpStatus.FORBIDDEN,
          "FORBIDDEN",
          "Insufficient permissions to publish this collection",
          Map.of());
    }
    int rev =
        repository
            .publishCollection(id)
            .orElseThrow(
                () ->
                    new ManagerApiException(
                        HttpStatus.NOT_FOUND,
                        "COLLECTION_NOT_FOUND",
                        "Collection not found",
                        Map.of()));
    repository.recordCollectionRevision(UUID.randomUUID(), id, rev, subject);
    return rev;
  }

  public List<ManagerDomainRepository.ViewerProfileRow> viewerProfiles(
      String subject, boolean isAdmin) {
    if (isAdmin) {
      return repository.findViewerProfiles();
    }
    return repository.findViewerProfilesForSubject(subject);
  }

  public List<ManagerDomainRepository.ViewerMediaRow> viewerItems() {
    return repository.findViewerMedia();
  }

  public StreamSlice prepareViewerStream(UUID id, String rangeHeader) {
    var item =
        repository
            .findViewerMedia(id)
            .orElseThrow(
                () ->
                    new ManagerApiException(
                        HttpStatus.NOT_FOUND, "MEDIA_NOT_FOUND", "Media item not found", Map.of()));
    byte[] all = repository.syntheticStreamBytes(item);
    MediaType contentType = MediaType.parseMediaType(item.mimeType());

    if (rangeHeader != null && rangeHeader.startsWith("bytes=")) {
      long[] bounds = parseByteRange(rangeHeader, all.length);
      int start = (int) bounds[0];
      int end = (int) bounds[1];
      int len = end - start + 1;
      byte[] slice = new byte[len];
      System.arraycopy(all, start, slice, 0, len);
      return new StreamSlice(contentType, slice, true, start, end, all.length);
    }

    return new StreamSlice(contentType, all, false, 0, Math.max(0, all.length - 1), all.length);
  }

  public List<ProcessCircuitBreakerRegistry.Snapshot> circuitBreakers() {
    return circuitBreakerRegistry.snapshots();
  }

  public ProcessCircuitBreakerRegistry.Snapshot resetCircuitBreaker(String key) {
    if (key == null || key.isBlank()) {
      throw new ManagerApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_BREAKER_KEY",
          "Circuit breaker key must not be blank",
          Map.of("key", "must not be blank"));
    }
    String normalized = key.trim();
    circuitBreakerRegistry.reset(normalized);
    return circuitBreakerRegistry.snapshots().stream()
        .filter(snapshot -> snapshot.key().equals(normalized))
        .findFirst()
        .orElse(
            new ProcessCircuitBreakerRegistry.Snapshot(
                normalized, ProcessCircuitBreakerRegistry.State.CLOSED, 0, null, null));
  }

  private static String normalizeIdempotencyKey(String rawKey) {
    if (rawKey == null || rawKey.isBlank()) {
      return null;
    }
    String trimmed = rawKey.trim();
    if (trimmed.length() > MAX_IDEMPOTENCY_KEY_LENGTH) {
      throw new ManagerApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_IDEMPOTENCY_KEY",
          "idempotencyKey must not exceed " + MAX_IDEMPOTENCY_KEY_LENGTH + " characters",
          Map.of("idempotencyKey", "too long"));
    }
    return trimmed;
  }

  private static void validateMovePath(String path, String field) {
    if (path == null || path.isBlank()) {
      throw invalidPath(field, "must not be blank");
    }
    if (path.indexOf('\0') >= 0) {
      throw invalidPath(field, "must not contain null bytes");
    }
    for (int i = 0; i < path.length(); i++) {
      char ch = path.charAt(i);
      if (ch == '\r' || ch == '\n' || ch < 0x20 || ch == 0x7F) {
        throw invalidPath(field, "must not contain control characters");
      }
      if (ch == ':') {
        throw invalidPath(field, "must not contain drive or ADS colons");
      }
    }
    for (String segment : PATH_SEPARATOR.split(path)) {
      if (segment.isEmpty()) {
        continue;
      }
      if ("..".equals(segment)) {
        throw invalidPath(field, "must not contain path traversal segments");
      }
      String trimmed = segment.replaceAll("[. ]+$", "");
      int dot = trimmed.indexOf('.');
      String baseName = dot >= 0 ? trimmed.substring(0, dot) : trimmed;
      if (RESERVED_WINDOWS_NAME.matcher(baseName).matches()) {
        throw invalidPath(field, "must not contain reserved Windows device names");
      }
    }
  }

  private static ManagerApiException invalidPath(String field, String reason) {
    return new ManagerApiException(
        HttpStatus.BAD_REQUEST,
        "INVALID_PATH",
        "Invalid path for '" + field + "': " + reason,
        Map.of(field, reason));
  }

  private static long[] parseByteRange(String rangeHeader, int totalLength) {
    if (totalLength <= 0) {
      throw rangeNotSatisfiable(totalLength);
    }
    String spec = rangeHeader.substring("bytes=".length()).split(",", -1)[0].trim();
    int dash = spec.indexOf('-');
    if (dash < 0 || spec.indexOf('-', dash + 1) >= 0) {
      throw rangeNotSatisfiable(totalLength);
    }
    String startPart = spec.substring(0, dash).trim();
    String endPart = spec.substring(dash + 1).trim();
    if (startPart.isEmpty() && endPart.isEmpty()) {
      throw rangeNotSatisfiable(totalLength);
    }
    try {
      long start;
      long end;
      if (startPart.isEmpty()) {
        long suffix = Long.parseLong(endPart);
        if (suffix <= 0) {
          throw rangeNotSatisfiable(totalLength);
        }
        start = Math.max(0L, totalLength - suffix);
        end = totalLength - 1L;
      } else {
        start = Long.parseLong(startPart);
        end =
            endPart.isEmpty()
                ? totalLength - 1L
                : Math.min(totalLength - 1L, Long.parseLong(endPart));
      }
      if (start < 0 || end < 0 || start >= totalLength || start > end) {
        throw rangeNotSatisfiable(totalLength);
      }
      return new long[] {start, end};
    } catch (NumberFormatException ex) {
      throw rangeNotSatisfiable(totalLength);
    }
  }

  private static ManagerApiException rangeNotSatisfiable(int totalLength) {
    return new ManagerApiException(
        HttpStatus.REQUESTED_RANGE_NOT_SATISFIABLE,
        "RANGE_NOT_SATISFIABLE",
        "Requested byte range cannot be satisfied",
        Map.of(),
        Map.of(HttpHeaders.CONTENT_RANGE, "bytes */" + totalLength));
  }
}
