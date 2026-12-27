package kalfilla.movierecord.catalog.internal.controller;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.nimbusds.jwt.JWTClaimsSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import kalfilla.movierecord.catalog.internal.repository.CatalogRepository;
import kalfilla.movierecord.catalog.internal.service.CatalogService;
import kalfilla.movierecord.security.ApiException;
import kalfilla.movierecord.security.GlobalProblemDetailHandler;
import kalfilla.movierecord.security.IdentityVerifier;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class CatalogControllersTest {
  private static final String AUTH = "Bearer synthetic-admin-token";

  private final IdentityVerifier identity = mock(IdentityVerifier.class);
  private final CatalogRepository repository = mock(CatalogRepository.class);
  private final CatalogService service = new CatalogService(repository);
  private final MockMvc mockMvc =
      MockMvcBuilders.standaloneSetup(
              new MastersController(identity, service),
              new LibrariesController(identity, service),
              new CollectionsController(identity, service))
          .setControllerAdvice(new GlobalProblemDetailHandler())
          .build();

  @Test
  void rejectsNonAdminOnCatalogAdminEndpoints() throws Exception {
    String devAuth = "Bearer synthetic-dev-token";
    doThrow(
            new ApiException(
                HttpStatus.FORBIDDEN, "FORBIDDEN", "Catalog administrator role required", Map.of()))
        .when(identity)
        .requireCatalogAdmin(devAuth);

    for (String path :
        new String[] {
          "/api/v1/catalog/masters",
          "/api/v1/catalog/libraries",
          "/api/v1/catalog/libraries/proposals"
        }) {
      mockMvc
          .perform(get(path).header("Authorization", devAuth))
          .andExpect(status().isForbidden())
          .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
          .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    }
  }

  @Test
  void scopesCollectionsForNonAdmins() throws Exception {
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
                new CatalogRepository.CollectionRow(pubId, "owner-2", "Public Col", "PUBLIC", 1)));

    mockMvc
        .perform(get("/api/v1/catalog/collections").header("Authorization", "Bearer user"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].name").value("Public Col"));
    verify(repository).findCollectionsForSubject("user-1");
    verify(repository, never()).findCollections();

    mockMvc
        .perform(get("/api/v1/catalog/collections").header("Authorization", "Bearer admin"))
        .andExpect(status().isOk());
    verify(repository).findCollections();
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
                new CatalogRepository.CollectionRow(
                    privateId, "owner-1", "Private", "PRIVATE", 2)));
    when(repository.hasCollectionWriteAccess(privateId, "user-1")).thenReturn(false);
    when(repository.hasCollectionWriteAccess(privateId, "rw-user")).thenReturn(true);
    when(repository.publishCollection(privateId)).thenReturn(Optional.of(3));

    mockMvc
        .perform(
            post("/api/v1/catalog/collections/{id}/publish", missingId)
                .header("Authorization", "Bearer user"))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("COLLECTION_NOT_FOUND"));

    mockMvc
        .perform(
            post("/api/v1/catalog/collections/{id}/publish", privateId)
                .header("Authorization", "Bearer user"))
        .andExpect(status().isForbidden())
        .andExpect(jsonPath("$.code").value("FORBIDDEN"));
    verify(repository, never()).publishCollection(privateId);

    mockMvc
        .perform(
            post("/api/v1/catalog/collections/{id}/publish", privateId)
                .header("Authorization", "Bearer owner"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.revisionNumber").value(3));

    mockMvc
        .perform(
            post("/api/v1/catalog/collections/{id}/publish", privateId)
                .header("Authorization", "Bearer rw"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.revisionNumber").value(3));

    mockMvc
        .perform(
            post("/api/v1/catalog/collections/{id}/publish", privateId)
                .header("Authorization", "Bearer admin"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.revisionNumber").value(3));
    verify(repository, times(3))
        .recordCollectionRevision(any(), any(), any(Integer.class), anyString());
  }

  @Test
  void returnsConflictWhenProposalWasAlreadyDecidedAndValidatesDecision() throws Exception {
    UUID id = UUID.randomUUID();
    UUID libId = UUID.randomUUID();
    when(repository.decideProposal(id, "APPROVED")).thenReturn(0);
    when(repository.findProposal(id))
        .thenReturn(
            Optional.of(
                new CatalogRepository.ProposalRow(
                    id, libId, "LIB-FILMS", "Synthetic Film", "/incoming/synth.mkv", "APPROVED")));

    mockMvc
        .perform(
            post("/api/v1/catalog/libraries/proposals/{id}/approve", id)
                .header("Authorization", AUTH))
        .andExpect(status().isConflict())
        .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
        .andExpect(jsonPath("$.code").value("PROPOSAL_ALREADY_DECIDED"));

    UUID unknownId = UUID.randomUUID();
    when(repository.decideProposal(unknownId, "APPROVED")).thenReturn(0);
    when(repository.findProposal(unknownId)).thenReturn(Optional.empty());

    for (String badDecision : new String[] {"APPROVE", "delete", "pending"}) {
      mockMvc
          .perform(
              post("/api/v1/catalog/libraries/proposals/{id}/{decision}", unknownId, badDecision)
                  .header("Authorization", AUTH))
          .andExpect(status().isBadRequest())
          .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
          .andExpect(jsonPath("$.code").value("INVALID_DECISION"));
    }

    mockMvc
        .perform(
            post("/api/v1/catalog/libraries/proposals/{id}/approve", unknownId)
                .header("Authorization", AUTH))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("PROPOSAL_NOT_FOUND"));
  }

  @Test
  void supportsMasterCrudWithCategoryValidationAndConflict() throws Exception {
    mockMvc
        .perform(
            post("/api/v1/catalog/masters")
                .header("Authorization", AUTH)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"category\":\"BAD\",\"code\":\"X\",\"label\":\"Label\"}"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.code").value("INVALID_MASTER_CATEGORY"));

    mockMvc
        .perform(
            post("/api/v1/catalog/masters")
                .header("Authorization", AUTH)
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    "{\"category\":\"CONTENT_TYPE\",\"code\":\"DOC\",\"label\":\"Documentaries\"}"))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.category").value("CONTENT_TYPE"))
        .andExpect(jsonPath("$.code").value("DOC"));

    doThrow(new DuplicateKeyException("dup"))
        .when(repository)
        .createMaster(any(), eq("PLATFORM"), eq("SNES"), eq("SNES"));
    mockMvc
        .perform(
            post("/api/v1/catalog/masters")
                .header("Authorization", AUTH)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"category\":\"PLATFORM\",\"code\":\"SNES\",\"label\":\"SNES\"}"))
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.code").value("MASTER_CONFLICT"));

    UUID existingId = UUID.randomUUID();
    UUID missingId = UUID.randomUUID();
    when(repository.deleteMaster(existingId)).thenReturn(1);
    when(repository.deleteMaster(missingId)).thenReturn(0);

    mockMvc
        .perform(delete("/api/v1/catalog/masters/{id}", existingId).header("Authorization", AUTH))
        .andExpect(status().isNoContent());
    mockMvc
        .perform(delete("/api/v1/catalog/masters/{id}", missingId).header("Authorization", AUTH))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("MASTER_NOT_FOUND"));
  }

  @Test
  void supportsLibraryCreateWithConflict() throws Exception {
    mockMvc
        .perform(
            post("/api/v1/catalog/libraries")
                .header("Authorization", AUTH)
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    "{\"code\":\"LIB-DOCS\",\"name\":\"Documentaries\",\"catalogProfile\":\"FILM\"}"))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.code").value("LIB-DOCS"))
        .andExpect(jsonPath("$.pendingProposals").value(0));

    doThrow(new DuplicateKeyException("dup"))
        .when(repository)
        .createLibrary(any(), eq("LIB-DUP"), eq("Dup"), eq("FILM"));
    mockMvc
        .perform(
            post("/api/v1/catalog/libraries")
                .header("Authorization", AUTH)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"code\":\"LIB-DUP\",\"name\":\"Dup\",\"catalogProfile\":\"FILM\"}"))
        .andExpect(status().isConflict())
        .andExpect(jsonPath("$.code").value("LIBRARY_CONFLICT"));
  }

  @Test
  void supportsCollectionCreateAndAclUpsertWithAuthorization() throws Exception {
    var ownerClaims = new JWTClaimsSet.Builder().subject("owner-1").build();
    var otherClaims = new JWTClaimsSet.Builder().subject("other-1").build();
    when(identity.requireIdentity("Bearer owner")).thenReturn(ownerClaims);
    when(identity.isAdmin(ownerClaims)).thenReturn(false);
    when(identity.requireIdentity("Bearer other")).thenReturn(otherClaims);
    when(identity.isAdmin(otherClaims)).thenReturn(false);

    mockMvc
        .perform(
            post("/api/v1/catalog/collections")
                .header("Authorization", "Bearer owner")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Favorites\",\"tier\":\"PRIVATE\"}"))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.ownerSubject").value("owner-1"))
        .andExpect(jsonPath("$.tier").value("PRIVATE"));

    mockMvc
        .perform(
            post("/api/v1/catalog/collections")
                .header("Authorization", "Bearer owner")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Invalid\",\"tier\":\"TEAM\"}"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.code").value("INVALID_COLLECTION_TIER"));

    UUID colId = UUID.randomUUID();
    when(repository.findCollection(colId))
        .thenReturn(
            Optional.of(
                new CatalogRepository.CollectionRow(colId, "owner-1", "Favorites", "SHARED", 1)));

    mockMvc
        .perform(
            post("/api/v1/catalog/collections/{id}/acl", colId)
                .header("Authorization", "Bearer other")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"granteeSubject\":\"guest-1\",\"accessLevel\":\"RO\"}"))
        .andExpect(status().isForbidden())
        .andExpect(jsonPath("$.code").value("FORBIDDEN"));

    mockMvc
        .perform(
            post("/api/v1/catalog/collections/{id}/acl", colId)
                .header("Authorization", "Bearer owner")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"granteeSubject\":\"guest-1\",\"accessLevel\":\"RW\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.granteeSubject").value("guest-1"))
        .andExpect(jsonPath("$.accessLevel").value("RW"));
    verify(repository).upsertCollectionAcl(colId, "guest-1", "RW");
  }
}
