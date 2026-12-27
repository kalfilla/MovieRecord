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
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/catalog/masters")
@RequiredArgsConstructor
public class MastersController {
  private final IdentityVerifier identity;
  private final CatalogService service;

  public record MasterEntryResponse(UUID id, String category, String code, String label) {}

  public record CreateMasterRequest(String category, String code, String label) {}

  @Operation(summary = "List catalog master entries")
  @GetMapping
  public List<MasterEntryResponse> masters(
      @RequestHeader(value = "Authorization", required = false) String auth) {
    identity.requireCatalogAdmin(auth);
    return service.masters().stream()
        .map(m -> new MasterEntryResponse(m.id(), m.category(), m.code(), m.label()))
        .toList();
  }

  @Operation(summary = "Create a catalog master entry")
  @PostMapping
  public ResponseEntity<MasterEntryResponse> createMaster(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @RequestBody(required = false) CreateMasterRequest request) {
    identity.requireCatalogAdmin(auth);
    if (request == null) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_MASTER",
          "Master request body must not be null",
          Map.of());
    }
    var m = service.createMaster(request.category(), request.code(), request.label());
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(new MasterEntryResponse(m.id(), m.category(), m.code(), m.label()));
  }

  @Operation(summary = "Delete a catalog master entry")
  @DeleteMapping("/{id}")
  public ResponseEntity<Void> deleteMaster(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @PathVariable UUID id) {
    identity.requireCatalogAdmin(auth);
    service.deleteMaster(id);
    return ResponseEntity.noContent().build();
  }
}
