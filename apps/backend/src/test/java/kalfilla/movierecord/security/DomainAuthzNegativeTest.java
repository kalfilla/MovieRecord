package kalfilla.movierecord.security;

import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.nimbusds.jwt.JWTClaimsSet;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import kalfilla.movierecord.catalog.internal.controller.CollectionsController;
import kalfilla.movierecord.catalog.internal.controller.LibrariesController;
import kalfilla.movierecord.catalog.internal.controller.MastersController;
import kalfilla.movierecord.catalog.internal.repository.CatalogRepository;
import kalfilla.movierecord.catalog.internal.service.CatalogService;
import kalfilla.movierecord.jobs.ProcessCircuitBreakerRegistry;
import kalfilla.movierecord.jobs.internal.controller.CircuitBreakersController;
import kalfilla.movierecord.jobs.internal.controller.JobsController;
import kalfilla.movierecord.jobs.internal.repository.JobsRepository;
import kalfilla.movierecord.jobs.internal.service.JobsService;
import kalfilla.movierecord.manager.internal.controller.UsersController;
import kalfilla.movierecord.manager.internal.service.ManagerIdentity;
import kalfilla.movierecord.manager.internal.service.ManagerUsersService;
import kalfilla.movierecord.storage.internal.controller.StorageAgentsController;
import kalfilla.movierecord.storage.internal.controller.StorageUnitsController;
import kalfilla.movierecord.storage.internal.repository.StorageDomainRepository;
import kalfilla.movierecord.storage.internal.service.AgentPackageService;
import kalfilla.movierecord.storage.internal.service.StorageDomainService;
import kalfilla.movierecord.viewer.internal.controller.ViewerProfilesController;
import kalfilla.movierecord.viewer.internal.repository.ViewerRepository;
import kalfilla.movierecord.viewer.internal.service.ViewerService;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

/**
 * Consolidated OWASP / AuthZ negative test suite verifying fail-closed 401/403 boundaries,
 * non-escalation of movierecord-dev, private collection/profile isolation, and PIN lockout.
 */
class DomainAuthzNegativeTest {
  private static final String DEV_AUTH = "Bearer synthetic-dev-token";
  private static final String USER_AUTH = "Bearer synthetic-user-token";

  private static final String[] ADMIN_GET_ENDPOINTS = {
    "/api/v1/storage/units",
    "/api/v1/storage/agents",
    "/api/v1/jobs",
    "/api/v1/circuit-breakers",
    "/api/v1/catalog/masters",
    "/api/v1/catalog/libraries",
    "/api/v1/manager/users"
  };

  private final IdentityVerifier identity = mock(IdentityVerifier.class);
  private final ManagerIdentity managerIdentity = mock(ManagerIdentity.class);
  private final StorageDomainRepository storageRepo = mock(StorageDomainRepository.class);
  private final JobsRepository jobsRepo = mock(JobsRepository.class);
  private final CatalogRepository catalogRepo = mock(CatalogRepository.class);
  private final ViewerRepository viewerRepo = mock(ViewerRepository.class);
  private final ManagerUsersService usersService = mock(ManagerUsersService.class);

  private final MockMvc mockMvc =
      MockMvcBuilders.standaloneSetup(
              new StorageUnitsController(identity, new StorageDomainService(storageRepo)),
              new StorageAgentsController(
                  identity, new StorageDomainService(storageRepo), new AgentPackageService("")),
              new JobsController(
                  identity, new JobsService(jobsRepo, new ProcessCircuitBreakerRegistry())),
              new CircuitBreakersController(
                  identity, new JobsService(jobsRepo, new ProcessCircuitBreakerRegistry())),
              new MastersController(identity, new CatalogService(catalogRepo)),
              new LibrariesController(identity, new CatalogService(catalogRepo)),
              new CollectionsController(identity, new CatalogService(catalogRepo)),
              new ViewerProfilesController(identity, new ViewerService(viewerRepo)),
              new UsersController(managerIdentity, usersService))
          .setControllerAdvice(new GlobalProblemDetailHandler())
          .build();

  private static JWTClaimsSet syntheticClaims(String subject) {
    return new JWTClaimsSet.Builder().subject(subject).build();
  }

  @Test
  void rejectsUnauthenticatedRequestsWith401OnAllAdminEndpoints() throws Exception {
    doThrow(
            new ApiException(
                HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "Missing or invalid token", Map.of()))
        .when(identity)
        .requireCatalogAdmin(null);
    doThrow(
            new ApiException(
                HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "Missing or invalid token", Map.of()))
        .when(managerIdentity)
        .requireCatalogAdmin(null);

    for (String endpoint : ADMIN_GET_ENDPOINTS) {
      mockMvc
          .perform(get(endpoint))
          .andExpect(status().isUnauthorized())
          .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
          .andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }
  }

  @Test
  void rejectsDevRoleEscalationWith403OnAllAdminEndpoints() throws Exception {
    doThrow(
            new ApiException(
                HttpStatus.FORBIDDEN, "FORBIDDEN", "Catalog administrator role required", Map.of()))
        .when(identity)
        .requireCatalogAdmin(DEV_AUTH);
    doThrow(
            new ApiException(
                HttpStatus.FORBIDDEN, "FORBIDDEN", "Catalog administrator role required", Map.of()))
        .when(managerIdentity)
        .requireCatalogAdmin(DEV_AUTH);

    for (String endpoint : ADMIN_GET_ENDPOINTS) {
      mockMvc
          .perform(get(endpoint).header("Authorization", DEV_AUTH))
          .andExpect(status().isForbidden())
          .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
          .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }
  }

  @Test
  void isolatesPrivateCollectionMutationsToOwnerOrAdmin() throws Exception {
    UUID collectionId = UUID.randomUUID();
    JWTClaimsSet caller = syntheticClaims("user-b");
    when(identity.requireIdentity(USER_AUTH)).thenReturn(caller);
    when(identity.isAdmin(caller)).thenReturn(false);
    when(catalogRepo.findCollection(collectionId))
        .thenReturn(
            Optional.of(
                new CatalogRepository.CollectionRow(
                    collectionId, "user-a", "Private Vault", "PRIVATE", 1)));

    mockMvc
        .perform(
            post("/api/v1/catalog/collections/{id}/publish", collectionId)
                .header("Authorization", USER_AUTH))
        .andExpect(status().isForbidden())
        .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
        .andExpect(jsonPath("$.code").value("FORBIDDEN"));

    mockMvc
        .perform(
            post("/api/v1/catalog/collections/{id}/acl", collectionId)
                .header("Authorization", USER_AUTH)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"granteeSubject\":\"user-b\",\"accessLevel\":\"RW\"}"))
        .andExpect(status().isForbidden())
        .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
        .andExpect(jsonPath("$.code").value("FORBIDDEN"));
  }

  @Test
  void isolatesViewerProfilePinVerificationAndEnforcesLockout() throws Exception {
    UUID profileId = UUID.randomUUID();
    JWTClaimsSet caller = syntheticClaims("user-b");
    when(identity.requireIdentity(USER_AUTH)).thenReturn(caller);
    when(identity.isAdmin(caller)).thenReturn(false);
    when(viewerRepo.findViewerProfileSecurity(profileId))
        .thenReturn(
            Optional.of(
                new ViewerRepository.ViewerProfileSecurityRow(
                    profileId, "user-a", "pbkdf2$120000$salt$hash", 0, null)));

    mockMvc
        .perform(
            post("/api/v1/viewer/profiles/{id}/verify-pin", profileId)
                .header("Authorization", USER_AUTH)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"pin\":\"1234\"}"))
        .andExpect(status().isForbidden())
        .andExpect(jsonPath("$.code").value("FORBIDDEN"));

    when(viewerRepo.findViewerProfileSecurity(profileId))
        .thenReturn(
            Optional.of(
                new ViewerRepository.ViewerProfileSecurityRow(
                    profileId,
                    "user-b",
                    "pbkdf2$120000$salt$hash",
                    5,
                    Instant.now().plusSeconds(600))));

    mockMvc
        .perform(
            post("/api/v1/viewer/profiles/{id}/verify-pin", profileId)
                .header("Authorization", USER_AUTH)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"pin\":\"1234\"}"))
        .andExpect(status().isTooManyRequests())
        .andExpect(jsonPath("$.code").value("PIN_LOCKED"));
  }
}
