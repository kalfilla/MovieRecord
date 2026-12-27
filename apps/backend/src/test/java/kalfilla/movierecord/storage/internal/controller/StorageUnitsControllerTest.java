package kalfilla.movierecord.storage.internal.controller;

import static org.mockito.ArgumentMatchers.any;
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
import kalfilla.movierecord.security.ApiException;
import kalfilla.movierecord.security.GlobalProblemDetailHandler;
import kalfilla.movierecord.security.IdentityVerifier;
import kalfilla.movierecord.storage.internal.repository.StorageDomainRepository;
import kalfilla.movierecord.storage.internal.service.AgentPackageService;
import kalfilla.movierecord.storage.internal.service.StorageDomainService;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class StorageUnitsControllerTest {
  private static final String AUTH = "Bearer synthetic-admin-token";

  private final IdentityVerifier identity = mock(IdentityVerifier.class);
  private final StorageDomainRepository repository = mock(StorageDomainRepository.class);
  private final StorageDomainService service = new StorageDomainService(repository);
  private final AgentPackageService packageService = new AgentPackageService("");
  private final MockMvc mockMvc =
      MockMvcBuilders.standaloneSetup(
              new StorageUnitsController(identity, service),
              new StorageAgentsController(identity, service, packageService))
          .setControllerAdvice(new GlobalProblemDetailHandler())
          .build();

  @Test
  void enforcesCopyOnlyWhenSourceUnitIsReadOnly() throws Exception {
    UUID srcId = UUID.randomUUID();
    UUID dstId = UUID.randomUUID();
    when(repository.findStorageUnit(srcId))
        .thenReturn(
            Optional.of(
                new StorageDomainRepository.StorageUnitRow(
                    srcId, "SRC", "Archive RO", "/mnt/ro", "RO", "ONLINE", 1000L, 500L)));
    when(repository.findStorageUnit(dstId))
        .thenReturn(
            Optional.of(
                new StorageDomainRepository.StorageUnitRow(
                    dstId, "DST", "NAS RW", "/mnt/rw", "RW", "ONLINE", 2000L, 1200L)));

    mockMvc
        .perform(
            post("/api/v1/storage/moves")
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
                new StorageDomainRepository.StorageUnitRow(
                    srcId, "SRC", "NAS RW", "/mnt/rw", "RW", "ONLINE", 1000L, 500L)));
    when(repository.findStorageUnit(dstId))
        .thenReturn(
            Optional.of(
                new StorageDomainRepository.StorageUnitRow(
                    dstId, "DST", "Unknown Quota", "/mnt/u", "RW", "ONLINE", 2000L, null)));

    mockMvc
        .perform(
            post("/api/v1/storage/moves")
                .header("Authorization", AUTH)
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    "{\"sourceUnitId\":\"%s\",\"targetUnitId\":\"%s\",\"sourcePath\":\"/a.mkv\",\"targetPath\":\"/b.mkv\"}"
                        .formatted(srcId, dstId)))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.code").value("TARGET_QUOTA_UNKNOWN"));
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
              post("/api/v1/storage/moves")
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
              post("/api/v1/storage/moves")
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

  @Test
  void rejectsNonAdminOnStorageAdminEndpointsAndHandlesUnknownAgentHeartbeat() throws Exception {
    String devAuth = "Bearer synthetic-dev-token";
    doThrow(
            new ApiException(
                HttpStatus.FORBIDDEN, "FORBIDDEN", "Catalog administrator role required", Map.of()))
        .when(identity)
        .requireCatalogAdmin(devAuth);

    for (String path : new String[] {"/api/v1/storage/units", "/api/v1/storage/agents"}) {
      mockMvc
          .perform(get(path).header("Authorization", devAuth))
          .andExpect(status().isForbidden())
          .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
          .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }

    UUID missingId = UUID.randomUUID();
    when(repository.recordHeartbeat(missingId)).thenReturn(0);
    mockMvc
        .perform(
            post("/api/v1/storage/agents/{id}/heartbeat", missingId).header("Authorization", AUTH))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("AGENT_NOT_FOUND"));
  }
}
