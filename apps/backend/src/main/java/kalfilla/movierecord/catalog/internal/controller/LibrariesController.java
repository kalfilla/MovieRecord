package kalfilla.movierecord.catalog.internal.controller;

import io.swagger.v3.oas.annotations.Operation;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import kalfilla.movierecord.catalog.internal.service.CatalogService;
import kalfilla.movierecord.security.ApiException;
import kalfilla.movierecord.security.IdentityVerifier;
import lombok.RequiredArgsConstructor;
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
@RequestMapping("/api/v1/catalog/libraries")
@RequiredArgsConstructor
public class LibrariesController {
  private final IdentityVerifier identity;
  private final CatalogService service;

  public record LibraryResponse(
      UUID id, String code, String name, String catalogProfile, int pendingProposals) {}

  public record CreateLibraryRequest(String code, String name, String catalogProfile) {}

  public record ProposalResponse(
      UUID id,
      UUID libraryId,
      String libraryCode,
      String title,
      String sourcePath,
      String status) {}

  public record ProposalDecisionResponse(UUID id, String status) {}

  @Operation(summary = "List catalog libraries")
  @GetMapping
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

  @Operation(summary = "Create a catalog library with zero ACLs")
  @PostMapping
  public ResponseEntity<LibraryResponse> createLibrary(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @RequestBody(required = false) CreateLibraryRequest request) {
    identity.requireCatalogAdmin(auth);
    if (request == null) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_LIBRARY",
          "Library request body must not be null",
          Map.of());
    }
    var l = service.createLibrary(request.code(), request.name(), request.catalogProfile());
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(
            new LibraryResponse(
                l.id(), l.code(), l.name(), l.catalogProfile(), l.pendingProposals()));
  }

  @Operation(summary = "List library ingestion proposals")
  @GetMapping("/proposals")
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
  @PostMapping("/proposals/{id}/{decision}")
  public ProposalDecisionResponse decideProposal(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @PathVariable UUID id,
      @PathVariable String decision) {
    identity.requireCatalogAdmin(auth);
    String status = service.decideProposal(id, decision);
    return new ProposalDecisionResponse(id, status);
  }
}
