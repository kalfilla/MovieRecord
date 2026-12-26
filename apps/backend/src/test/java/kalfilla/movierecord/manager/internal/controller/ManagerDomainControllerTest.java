package kalfilla.movierecord.manager.internal.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.nimbusds.jwt.JWTClaimsSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import kalfilla.movierecord.manager.ManagerApiException;
import kalfilla.movierecord.manager.internal.repository.ManagerDomainRepository;
import kalfilla.movierecord.manager.internal.service.ManagerDomainService;
import kalfilla.movierecord.manager.internal.service.ManagerIdentity;
import kalfilla.movierecord.manager.internal.service.ProcessCircuitBreakerRegistry;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class ManagerDomainControllerTest {
  private static final String AUTH = "Bearer synthetic-admin-token";

  private final ManagerIdentity identity = mock(ManagerIdentity.class);
  private final ManagerDomainRepository repository = mock(ManagerDomainRepository.class);
  private final ProcessCircuitBreakerRegistry circuitBreakers = new ProcessCircuitBreakerRegistry();
  private final ManagerDomainService service =
      new ManagerDomainService(repository, circuitBreakers);
  private final MockMvc mockMvc =
      MockMvcBuilders.standaloneSetup(new ManagerDomainController(identity, service))
          .setControllerAdvice(new ManagerExceptionHandler())
          .build();

  @Test
  void enforcesCopyOnlyWhenSourceUnitIsReadOnly() throws Exception {
    UUID srcId = UUID.randomUUID();
    UUID dstId = UUID.randomUUID();
    when(repository.findStorageUnit(srcId))
        .thenReturn(
            Optional.of(
                new ManagerDomainRepository.StorageUnitRow(
                    srcId, "SRC", "Archive RO", "/mnt/ro", "RO", "ONLINE", 1000L, 500L)));
    when(repository.findStorageUnit(dstId))
        .thenReturn(
            Optional.of(
                new ManagerDomainRepository.StorageUnitRow(
                    dstId, "DST", "NAS RW", "/mnt/rw", "RW", "ONLINE", 2000L, 1200L)));

    mockMvc
        .perform(
            post("/api/v1/manager/storage/moves")
                .header("Authorization", AUTH)
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    "{\"sourceUnitId\":\"%s\",\"targetUnitId\":\"%s\",\"sourcePath\":\"/a.mkv\",\"targetPath\":\"/b.mkv\"}"
                        .formatted(srcId, dstId)))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.mode").value("COPY_ONLY"))
        .andExpect(jsonPath("$.status").value("PLANNED"));
  }

  @Test
  void blocksMoveWhenTargetQuotaIsUnknown() throws Exception {
    UUID srcId = UUID.randomUUID();
    UUID dstId = UUID.randomUUID();
    when(repository.findStorageUnit(srcId))
        .thenReturn(
            Optional.of(
                new ManagerDomainRepository.StorageUnitRow(
                    srcId, "SRC", "NAS RW", "/mnt/rw", "RW", "ONLINE", 1000L, 500L)));
    when(repository.findStorageUnit(dstId))
        .thenReturn(
            Optional.of(
                new ManagerDomainRepository.StorageUnitRow(
                    dstId, "DST", "Unknown Quota", "/mnt/u", "RW", "ONLINE", 2000L, null)));

    mockMvc
        .perform(
            post("/api/v1/manager/storage/moves")
                .header("Authorization", AUTH)
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    "{\"sourceUnitId\":\"%s\",\"targetUnitId\":\"%s\",\"sourcePath\":\"/a.mkv\",\"targetPath\":\"/b.mkv\"}"
                        .formatted(srcId, dstId)))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.code").value("TARGET_QUOTA_UNKNOWN"));
  }

  @Test
  void supportsHttpRangePartialContentStreaming() throws Exception {
    UUID mediaId = UUID.randomUUID();
    var row =
        new ManagerDomainRepository.ViewerMediaRow(
            mediaId, "Clip", "video", "video/mp4", "Summary", "0123456789ABCDEF");
    when(repository.findViewerMedia(mediaId)).thenReturn(Optional.of(row));
    when(repository.syntheticStreamBytes(row)).thenReturn("0123456789ABCDEF".getBytes());

    mockMvc
        .perform(
            get("/api/v1/manager/viewer/items/{id}/stream", mediaId)
                .header("Authorization", AUTH)
                .header(HttpHeaders.RANGE, "bytes=0-3"))
        .andExpect(status().isPartialContent())
        .andExpect(header().string(HttpHeaders.ACCEPT_RANGES, "bytes"))
        .andExpect(header().string(HttpHeaders.CONTENT_RANGE, "bytes 0-3/16"))
        .andExpect(header().string("X-Content-Type-Options", "nosniff"))
        .andExpect(content().string("0123"));

    mockMvc
        .perform(
            get("/api/v1/manager/viewer/items/{id}/stream", mediaId).header("Authorization", AUTH))
        .andExpect(status().isOk())
        .andExpect(header().string(HttpHeaders.ACCEPT_RANGES, "bytes"))
        .andExpect(header().string("X-Content-Type-Options", "nosniff"))
        .andExpect(content().string("0123456789ABCDEF"));
  }

  @Test
  void rejectsMalformedAndOutOfBoundsRangeHeadersWithProblemDetail() throws Exception {
    UUID mediaId = UUID.randomUUID();
    var row =
        new ManagerDomainRepository.ViewerMediaRow(
            mediaId, "Clip", "video", "video/mp4", "Summary", "0123456789ABCDEF");
    when(repository.findViewerMedia(mediaId)).thenReturn(Optional.of(row));
    when(repository.syntheticStreamBytes(row)).thenReturn("0123456789ABCDEF".getBytes());

    for (String badRange :
        new String[] {"bytes=abc-def", "bytes=-", "bytes=10-5", "bytes=99-100", "bytes=0-1-2"}) {
      mockMvc
          .perform(
              get("/api/v1/manager/viewer/items/{id}/stream", mediaId)
                  .header("Authorization", AUTH)
                  .header(HttpHeaders.RANGE, badRange))
          .andExpect(status().isRequestedRangeNotSatisfiable())
          .andExpect(header().string(HttpHeaders.CONTENT_RANGE, "bytes */16"))
          .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
          .andExpect(jsonPath("$.type").value("urn:movierecord:error:range-not-satisfiable"))
          .andExpect(jsonPath("$.status").value(416))
          .andExpect(jsonPath("$.code").value("RANGE_NOT_SATISFIABLE"));
    }
  }

  @Test
  void rejectsNonAdminAndDevRoleOnAdminEndpointsWithForbidden() throws Exception {
    String devAuth = "Bearer synthetic-dev-token";
    doThrow(
            new ManagerApiException(
                HttpStatus.FORBIDDEN, "FORBIDDEN", "Catalog administrator role required", Map.of()))
        .when(identity)
        .requireCatalogAdmin(devAuth);

    for (String path :
        new String[] {
          "/api/v1/manager/storage/units",
          "/api/v1/manager/agents",
          "/api/v1/manager/jobs",
          "/api/v1/manager/jobs/normalization",
          "/api/v1/manager/masters",
          "/api/v1/manager/libraries",
          "/api/v1/manager/libraries/proposals"
        }) {
      mockMvc
          .perform(get(path).header("Authorization", devAuth))
          .andExpect(status().isForbidden())
          .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
          .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }
  }

  @Test
  void scopesCollectionsAndViewerProfilesForNonAdmins() throws Exception {
    var userClaims =
        new JWTClaimsSet.Builder()
            .subject("user-1")
            .claim("realm_access", Map.of("roles", List.of("movierecord-dev")))
            .build();
    var adminClaims =
        new JWTClaimsSet.Builder()
            .subject("admin-1")
            .claim("realm_access", Map.of("roles", List.of("movierecord-user-admin")))
            .build();
    when(identity.requireIdentity("Bearer user")).thenReturn(userClaims);
    when(identity.isAdmin(userClaims)).thenReturn(false);
    when(identity.requireIdentity("Bearer admin")).thenReturn(adminClaims);
    when(identity.isAdmin(adminClaims)).thenReturn(true);

    UUID pubId = UUID.randomUUID();
    when(repository.findCollectionsForSubject("user-1"))
        .thenReturn(
            List.of(
                new ManagerDomainRepository.CollectionRow(
                    pubId, "owner-2", "Public Col", "PUBLIC", 1)));
    when(repository.findViewerProfilesForSubject("user-1"))
        .thenReturn(
            List.of(
                new ManagerDomainRepository.ViewerProfileRow(
                    UUID.randomUUID(), "User 1 Profile", "avatar-1", false, false)));

    mockMvc
        .perform(get("/api/v1/manager/collections").header("Authorization", "Bearer user"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].name").value("Public Col"));
    verify(repository).findCollectionsForSubject("user-1");
    verify(repository, never()).findCollections();

    mockMvc
        .perform(get("/api/v1/manager/viewer-profiles").header("Authorization", "Bearer user"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].displayName").value("User 1 Profile"));
    verify(repository).findViewerProfilesForSubject("user-1");
    verify(repository, never()).findViewerProfiles();

    mockMvc
        .perform(get("/api/v1/manager/collections").header("Authorization", "Bearer admin"))
        .andExpect(status().isOk());
    verify(repository).findCollections();

    mockMvc
        .perform(get("/api/v1/manager/viewer-profiles").header("Authorization", "Bearer admin"))
        .andExpect(status().isOk());
    verify(repository).findViewerProfiles();
  }

  @Test
  void enforcesAuthorizationAndNotFoundOnPublishCollection() throws Exception {
    UUID missingId = UUID.randomUUID();
    UUID privateId = UUID.randomUUID();
    var userClaims = new JWTClaimsSet.Builder().subject("user-1").build();
    var ownerClaims = new JWTClaimsSet.Builder().subject("owner-1").build();
    var rwClaims = new JWTClaimsSet.Builder().subject("rw-user").build();
    var adminClaims = new JWTClaimsSet.Builder().subject("admin-1").build();

    when(identity.requireIdentity("Bearer user")).thenReturn(userClaims);
    when(identity.isAdmin(userClaims)).thenReturn(false);
    when(identity.requireIdentity("Bearer owner")).thenReturn(ownerClaims);
    when(identity.isAdmin(ownerClaims)).thenReturn(false);
    when(identity.requireIdentity("Bearer rw")).thenReturn(rwClaims);
    when(identity.isAdmin(rwClaims)).thenReturn(false);
    when(identity.requireIdentity("Bearer admin")).thenReturn(adminClaims);
    when(identity.isAdmin(adminClaims)).thenReturn(true);

    when(repository.findCollection(missingId)).thenReturn(Optional.empty());
    when(repository.findCollection(privateId))
        .thenReturn(
            Optional.of(
                new ManagerDomainRepository.CollectionRow(
                    privateId, "owner-1", "Private", "PRIVATE", 2)));
    when(repository.hasCollectionWriteAccess(privateId, "user-1")).thenReturn(false);
    when(repository.hasCollectionWriteAccess(privateId, "rw-user")).thenReturn(true);
    when(repository.publishCollection(privateId)).thenReturn(Optional.of(3));

    mockMvc
        .perform(
            post("/api/v1/manager/collections/{id}/publish", missingId)
                .header("Authorization", "Bearer user"))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("COLLECTION_NOT_FOUND"));

    mockMvc
        .perform(
            post("/api/v1/manager/collections/{id}/publish", privateId)
                .header("Authorization", "Bearer user"))
        .andExpect(status().isForbidden())
        .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    verify(repository, never()).publishCollection(privateId);

    mockMvc
        .perform(
            post("/api/v1/manager/collections/{id}/publish", privateId)
                .header("Authorization", "Bearer owner"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.revisionNumber").value(3));

    mockMvc
        .perform(
            post("/api/v1/manager/collections/{id}/publish", privateId)
                .header("Authorization", "Bearer rw"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.revisionNumber").value(3));

    mockMvc
        .perform(
            post("/api/v1/manager/collections/{id}/publish", privateId)
                .header("Authorization", "Bearer admin"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.revisionNumber").value(3));
    verify(repository, times(3))
        .recordCollectionRevision(any(), any(), any(Integer.class), anyString());
  }

  @Test
  void returnsConflictWhenProposalWasAlreadyDecided() throws Exception {
    UUID id = UUID.randomUUID();
    UUID libId = UUID.randomUUID();
    when(repository.decideProposal(id, "APPROVED")).thenReturn(0);
    when(repository.findProposal(id))
        .thenReturn(
            Optional.of(
                new ManagerDomainRepository.ProposalRow(
                    id, libId, "LIB-FILMS", "Synthetic Film", "/incoming/synth.mkv", "APPROVED")));

    mockMvc
        .perform(
            post("/api/v1/manager/libraries/proposals/{id}/approve", id)
                .header("Authorization", AUTH))
        .andExpect(status().isConflict())
        .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
        .andExpect(jsonPath("$.code").value("PROPOSAL_ALREADY_DECIDED"));
  }

  @Test
  void validatesCreateJobProcessTypeIdempotencyAndCircuitBreaker() throws Exception {
    mockMvc
        .perform(
            post("/api/v1/manager/jobs")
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
            post("/api/v1/manager/jobs")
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
            post("/api/v1/manager/jobs")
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
    var queuedJob =
        new ManagerDomainRepository.JobRow(jobId, "STORAGE_SCAN", "QUEUED", 0, null, 1L);
    var cancelledJob =
        new ManagerDomainRepository.JobRow(jobId, "STORAGE_SCAN", "CANCELLED", 0, null, 1L);
    var retriedJob =
        new ManagerDomainRepository.JobRow(jobId, "STORAGE_SCAN", "QUEUED", 0, null, 2L);

    when(repository.findJob(missingId)).thenReturn(Optional.empty());
    when(repository.findJob(jobId))
        .thenReturn(Optional.of(queuedJob))
        .thenReturn(Optional.of(cancelledJob));
    when(repository.cancelJob(jobId)).thenReturn(1);

    mockMvc
        .perform(post("/api/v1/manager/jobs/{id}/cancel", jobId).header("Authorization", AUTH))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.status").value("CANCELLED"));

    mockMvc
        .perform(post("/api/v1/manager/jobs/{id}/cancel", missingId).header("Authorization", AUTH))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("JOB_NOT_FOUND"));

    when(repository.findJob(jobId))
        .thenReturn(Optional.of(cancelledJob))
        .thenReturn(Optional.of(retriedJob));
    when(repository.retryJob(jobId)).thenReturn(1);

    mockMvc
        .perform(post("/api/v1/manager/jobs/{id}/retry", jobId).header("Authorization", AUTH))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.status").value("QUEUED"))
        .andExpect(jsonPath("$.fencingToken").value(2));

    mockMvc
        .perform(post("/api/v1/manager/jobs/{id}/retry", missingId).header("Authorization", AUTH))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("JOB_NOT_FOUND"));
  }

  @Test
  void listsAndResetsCircuitBreakers() throws Exception {
    circuitBreakers.recordFailure("LOG_PURGE", "err-1");
    circuitBreakers.recordFailure("LOG_PURGE", "err-2");
    circuitBreakers.recordFailure("LOG_PURGE", "err-3");

    mockMvc
        .perform(get("/api/v1/manager/circuit-breakers").header("Authorization", AUTH))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].key").value("LOG_PURGE"))
        .andExpect(jsonPath("$[0].state").value("OPEN"))
        .andExpect(jsonPath("$[0].failureCount").value(3));

    mockMvc
        .perform(
            post("/api/v1/manager/circuit-breakers/{key}/reset", "LOG_PURGE")
                .header("Authorization", AUTH))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.key").value("LOG_PURGE"))
        .andExpect(jsonPath("$.state").value("CLOSED"))
        .andExpect(jsonPath("$.failureCount").value(0));
  }

  @Test
  void validatesProposalDecisionAndReturnsNotFoundForUnknownMutationIds() throws Exception {
    UUID id = UUID.randomUUID();
    when(repository.decideProposal(id, "APPROVED")).thenReturn(0);
    when(repository.quarantineItem(id)).thenReturn(0);
    when(repository.recordHeartbeat(id)).thenReturn(0);

    for (String badDecision : new String[] {"APPROVE", "delete", "pending"}) {
      mockMvc
          .perform(
              post("/api/v1/manager/libraries/proposals/{id}/{decision}", id, badDecision)
                  .header("Authorization", AUTH))
          .andExpect(status().isBadRequest())
          .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
          .andExpect(jsonPath("$.code").value("INVALID_DECISION"));
    }
    verify(repository, never()).decideProposal(any(), anyString());

    mockMvc
        .perform(
            post("/api/v1/manager/libraries/proposals/{id}/approve", id)
                .header("Authorization", AUTH))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("PROPOSAL_NOT_FOUND"));

    mockMvc
        .perform(
            post("/api/v1/manager/jobs/normalization/{id}/quarantine", id)
                .header("Authorization", AUTH))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("NORMALIZATION_ITEM_NOT_FOUND"));

    mockMvc
        .perform(post("/api/v1/manager/agents/{id}/heartbeat", id).header("Authorization", AUTH))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("AGENT_NOT_FOUND"));
  }

  @Test
  void rejectsInvalidMovePathsWithBadRequestProblemDetail() throws Exception {
    UUID srcId = UUID.randomUUID();
    UUID dstId = UUID.randomUUID();
    for (String badPath :
        new String[] {
          "",
          "   ",
          "/movies/../secret.mkv",
          "../escape.mkv",
          "/movies/file\\u0000.mkv",
          "/movies/CON",
          "/movies/prn.txt",
          "/movies/AUX.mkv",
          "/movies/nul",
          "/movies/COM1.mp4",
          "/movies/LPT9",
          "C:/movies/a.mkv",
          "/movies/a.mkv:stream",
          "/movies/line\\nbreak.mkv",
          "/movies/carriage\\rreturn.mkv"
        }) {
      mockMvc
          .perform(
              post("/api/v1/manager/storage/moves")
                  .header("Authorization", AUTH)
                  .contentType(MediaType.APPLICATION_JSON)
                  .content(
                      "{\"sourceUnitId\":\"%s\",\"targetUnitId\":\"%s\",\"sourcePath\":\"%s\",\"targetPath\":\"/ok.mkv\"}"
                          .formatted(srcId, dstId, badPath)))
          .andExpect(status().isBadRequest())
          .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
          .andExpect(jsonPath("$.code").value("INVALID_PATH"));

      mockMvc
          .perform(
              post("/api/v1/manager/storage/moves")
                  .header("Authorization", AUTH)
                  .contentType(MediaType.APPLICATION_JSON)
                  .content(
                      "{\"sourceUnitId\":\"%s\",\"targetUnitId\":\"%s\",\"sourcePath\":\"/ok.mkv\",\"targetPath\":\"%s\"}"
                          .formatted(srcId, dstId, badPath)))
          .andExpect(status().isBadRequest())
          .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
          .andExpect(jsonPath("$.code").value("INVALID_PATH"));
    }
    verify(repository, never()).recordMovePlan(any(), any(), any(), any(), any(), any());
  }
}
