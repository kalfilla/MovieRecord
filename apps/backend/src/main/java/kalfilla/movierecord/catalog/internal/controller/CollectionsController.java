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
@RequestMapping("/api/v1/catalog/collections")
@RequiredArgsConstructor
public class CollectionsController {
  private final IdentityVerifier identity;
  private final CatalogService service;

  public record CollectionResponse(
      UUID id, String ownerSubject, String name, String tier, int revisionNumber) {}

  public record CreateCollectionRequest(String name, String tier) {}

  public record UpsertCollectionAclRequest(String granteeSubject, String accessLevel) {}

  public record CollectionAclResponse(
      UUID collectionId, String granteeSubject, String accessLevel) {}

  public record CollectionPublishResponse(UUID id, int revisionNumber) {}

  @Operation(summary = "List collections visible to the authenticated user")
  @GetMapping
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

  @Operation(summary = "Create a collection owned by the authenticated user")
  @PostMapping
  public ResponseEntity<CollectionResponse> createCollection(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @RequestBody(required = false) CreateCollectionRequest request) {
    var claims = identity.requireIdentity(auth);
    if (request == null) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_COLLECTION",
          "Collection request body must not be null",
          Map.of());
    }
    var c = service.createCollection(claims.getSubject(), request.name(), request.tier());
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(
            new CollectionResponse(
                c.id(), c.ownerSubject(), c.name(), c.tier(), c.revisionNumber()));
  }

  @Operation(summary = "Upsert an RO or RW ACL grant on a collection")
  @PostMapping("/{id}/acl")
  public CollectionAclResponse upsertCollectionAcl(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @PathVariable UUID id,
      @RequestBody(required = false) UpsertCollectionAclRequest request) {
    var claims = identity.requireIdentity(auth);
    if (request == null) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST, "INVALID_ACL", "ACL request body must not be null", Map.of());
    }
    var result =
        service.upsertCollectionAcl(
            id,
            claims.getSubject(),
            identity.isAdmin(claims),
            request.granteeSubject(),
            request.accessLevel());
    return new CollectionAclResponse(
        result.collectionId(), result.granteeSubject(), result.accessLevel());
  }

  @Operation(summary = "Publish a new immutable revision of a collection")
  @PostMapping("/{id}/publish")
  public CollectionPublishResponse publishCollection(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @PathVariable UUID id) {
    var claims = identity.requireIdentity(auth);
    int rev = service.publishCollection(id, claims.getSubject(), identity.isAdmin(claims));
    return new CollectionPublishResponse(id, rev);
  }
}
