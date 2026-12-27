package kalfilla.movierecord.catalog.internal.service;

import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import kalfilla.movierecord.catalog.internal.repository.CatalogRepository;
import kalfilla.movierecord.security.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;

@RequiredArgsConstructor
public class CatalogService {
  private static final Set<String> VALID_MASTER_CATEGORIES =
      Set.of("CONTENT_TYPE", "PLATFORM", "ACCESS_GROUP", "SIDECAR_EXT");
  private static final Set<String> VALID_COLLECTION_TIERS = Set.of("PRIVATE", "SHARED", "PUBLIC");
  private static final Set<String> VALID_ACL_LEVELS = Set.of("RO", "RW");

  private final CatalogRepository repository;

  public record CollectionAclResult(UUID collectionId, String granteeSubject, String accessLevel) {}

  public List<CatalogRepository.MasterEntryRow> masters() {
    return repository.findMasters();
  }

  public CatalogRepository.MasterEntryRow createMaster(String category, String code, String label) {
    String normalizedCategory =
        requireNonBlankUpper(category, "category", "INVALID_MASTER_CATEGORY");
    if (!VALID_MASTER_CATEGORIES.contains(normalizedCategory)) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_MASTER_CATEGORY",
          "Unsupported master category: " + normalizedCategory,
          Map.of("category", "must be one of " + VALID_MASTER_CATEGORIES));
    }
    String normalizedCode = requireNonBlankUpper(code, "code", "INVALID_MASTER");
    String normalizedLabel = requireNonBlank(label, "label", "INVALID_MASTER");
    UUID id = UUID.randomUUID();
    try {
      repository.createMaster(id, normalizedCategory, normalizedCode, normalizedLabel);
    } catch (DuplicateKeyException ex) {
      throw new ApiException(
          HttpStatus.CONFLICT,
          "MASTER_CONFLICT",
          "Master entry already exists for (" + normalizedCategory + ", " + normalizedCode + ")",
          Map.of("category", normalizedCategory, "code", normalizedCode));
    }
    return new CatalogRepository.MasterEntryRow(
        id, normalizedCategory, normalizedCode, normalizedLabel);
  }

  public void deleteMaster(UUID id) {
    if (repository.deleteMaster(id) == 0) {
      throw new ApiException(
          HttpStatus.NOT_FOUND, "MASTER_NOT_FOUND", "Master entry not found", Map.of());
    }
  }

  public List<CatalogRepository.LibraryRow> libraries() {
    return repository.findLibraries();
  }

  public CatalogRepository.LibraryRow createLibrary(
      String code, String name, String catalogProfile) {
    String normalizedCode = requireNonBlankUpper(code, "code", "INVALID_LIBRARY");
    String normalizedName = requireNonBlank(name, "name", "INVALID_LIBRARY");
    String normalizedProfile =
        requireNonBlankUpper(catalogProfile, "catalogProfile", "INVALID_LIBRARY");
    UUID id = UUID.randomUUID();
    try {
      repository.createLibrary(id, normalizedCode, normalizedName, normalizedProfile);
    } catch (DuplicateKeyException ex) {
      throw new ApiException(
          HttpStatus.CONFLICT,
          "LIBRARY_CONFLICT",
          "Library code already exists: " + normalizedCode,
          Map.of("code", normalizedCode));
    }
    return new CatalogRepository.LibraryRow(
        id, normalizedCode, normalizedName, normalizedProfile, 0);
  }

  public List<CatalogRepository.ProposalRow> proposals() {
    return repository.findProposals();
  }

  public String decideProposal(UUID id, String decision) {
    String status =
        switch (decision) {
          case "approve" -> "APPROVED";
          case "reject" -> "REJECTED";
          default ->
              throw new ApiException(
                  HttpStatus.BAD_REQUEST,
                  "INVALID_DECISION",
                  "Decision must be 'approve' or 'reject'",
                  Map.of("decision", "must be 'approve' or 'reject'"));
        };
    if (repository.decideProposal(id, status) == 0) {
      var existing = repository.findProposal(id);
      if (existing.isPresent()) {
        throw new ApiException(
            HttpStatus.CONFLICT,
            "PROPOSAL_ALREADY_DECIDED",
            "Proposal has already been decided",
            Map.of("status", existing.get().status()));
      }
      throw new ApiException(
          HttpStatus.NOT_FOUND, "PROPOSAL_NOT_FOUND", "Proposal not found", Map.of());
    }
    return status;
  }

  public List<CatalogRepository.CollectionRow> collections(String subject, boolean isAdmin) {
    if (isAdmin) {
      return repository.findCollections();
    }
    return repository.findCollectionsForSubject(subject);
  }

  public CatalogRepository.CollectionRow createCollection(
      String ownerSubject, String name, String tier) {
    String normalizedName = requireNonBlank(name, "name", "INVALID_COLLECTION");
    String normalizedTier = requireNonBlankUpper(tier, "tier", "INVALID_COLLECTION_TIER");
    if (!VALID_COLLECTION_TIERS.contains(normalizedTier)) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_COLLECTION_TIER",
          "Unsupported collection tier: " + normalizedTier,
          Map.of("tier", "must be one of " + VALID_COLLECTION_TIERS));
    }
    UUID id = UUID.randomUUID();
    repository.createCollection(id, ownerSubject, normalizedName, normalizedTier);
    return new CatalogRepository.CollectionRow(id, ownerSubject, normalizedName, normalizedTier, 1);
  }

  public CollectionAclResult upsertCollectionAcl(
      UUID collectionId,
      String callerSubject,
      boolean isAdmin,
      String granteeSubject,
      String accessLevel) {
    var collection =
        repository
            .findCollection(collectionId)
            .orElseThrow(
                () ->
                    new ApiException(
                        HttpStatus.NOT_FOUND,
                        "COLLECTION_NOT_FOUND",
                        "Collection not found",
                        Map.of()));
    if (!isAdmin && !callerSubject.equals(collection.ownerSubject())) {
      throw new ApiException(
          HttpStatus.FORBIDDEN,
          "FORBIDDEN",
          "Only the collection owner or an administrator can manage ACL grants",
          Map.of());
    }
    String normalizedGrantee = requireNonBlank(granteeSubject, "granteeSubject", "INVALID_ACL");
    String normalizedLevel = requireNonBlankUpper(accessLevel, "accessLevel", "INVALID_ACL");
    if (!VALID_ACL_LEVELS.contains(normalizedLevel)) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_ACL",
          "Unsupported ACL access level: " + normalizedLevel,
          Map.of("accessLevel", "must be RO or RW"));
    }
    repository.upsertCollectionAcl(collectionId, normalizedGrantee, normalizedLevel);
    return new CollectionAclResult(collectionId, normalizedGrantee, normalizedLevel);
  }

  @Transactional
  public int publishCollection(UUID id, String subject, boolean isAdmin) {
    var collection =
        repository
            .findCollection(id)
            .orElseThrow(
                () ->
                    new ApiException(
                        HttpStatus.NOT_FOUND,
                        "COLLECTION_NOT_FOUND",
                        "Collection not found",
                        Map.of()));
    boolean authorized =
        isAdmin
            || subject.equals(collection.ownerSubject())
            || repository.hasCollectionWriteAccess(id, subject);
    if (!authorized) {
      throw new ApiException(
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
                    new ApiException(
                        HttpStatus.NOT_FOUND,
                        "COLLECTION_NOT_FOUND",
                        "Collection not found",
                        Map.of()));
    repository.recordCollectionRevision(UUID.randomUUID(), id, rev, subject);
    return rev;
  }

  private static String requireNonBlank(String value, String field, String errorCode) {
    if (value == null || value.isBlank()) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          errorCode,
          field + " must not be blank",
          Map.of(field, "must not be blank"));
    }
    return value.trim();
  }

  private static String requireNonBlankUpper(String value, String field, String errorCode) {
    return requireNonBlank(value, field, errorCode).toUpperCase(Locale.ROOT);
  }
}
