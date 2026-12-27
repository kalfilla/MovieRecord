package kalfilla.movierecord.catalog.internal.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;

@RequiredArgsConstructor
public class CatalogRepository {
  private final JdbcTemplate jdbc;

  public record MasterEntryRow(UUID id, String category, String code, String label) {}

  public record LibraryRow(
      UUID id, String code, String name, String catalogProfile, int pendingProposals) {}

  public record ProposalRow(
      UUID id,
      UUID libraryId,
      String libraryCode,
      String title,
      String sourcePath,
      String status) {}

  public record CollectionRow(
      UUID id, String ownerSubject, String name, String tier, int revisionNumber) {}

  public List<MasterEntryRow> findMasters() {
    return jdbc.query(
        "SELECT id, category, code, label FROM master_entry ORDER BY category, code",
        (rs, i) ->
            new MasterEntryRow(
                rs.getObject("id", UUID.class),
                rs.getString("category"),
                rs.getString("code"),
                rs.getString("label")));
  }

  public void createMaster(UUID id, String category, String code, String label) {
    jdbc.update(
        "INSERT INTO master_entry (id, category, code, label) VALUES (?, ?, ?, ?)",
        id,
        category,
        code,
        label);
  }

  public int deleteMaster(UUID id) {
    return jdbc.update("DELETE FROM master_entry WHERE id = ?", id);
  }

  public List<LibraryRow> findLibraries() {
    return jdbc.query(
        """
        SELECT l.id, l.code, l.name, l.catalog_profile,
               (SELECT COUNT(*) FROM library_ingestion_proposal p WHERE p.library_id = l.id AND p.status = 'PENDING') AS pending_cnt
        FROM catalog_library l
        ORDER BY l.code
        """,
        (rs, i) ->
            new LibraryRow(
                rs.getObject("id", UUID.class),
                rs.getString("code"),
                rs.getString("name"),
                rs.getString("catalog_profile"),
                rs.getInt("pending_cnt")));
  }

  public void createLibrary(UUID id, String code, String name, String catalogProfile) {
    jdbc.update(
        "INSERT INTO catalog_library (id, code, name, catalog_profile) VALUES (?, ?, ?, ?)",
        id,
        code,
        name,
        catalogProfile);
  }

  public List<ProposalRow> findProposals() {
    return jdbc.query(
        """
        SELECT p.id, p.library_id, l.code AS library_code, p.title, p.source_path, p.status
        FROM library_ingestion_proposal p
        JOIN catalog_library l ON l.id = p.library_id
        ORDER BY p.created_at DESC
        """,
        (rs, i) ->
            new ProposalRow(
                rs.getObject("id", UUID.class),
                rs.getObject("library_id", UUID.class),
                rs.getString("library_code"),
                rs.getString("title"),
                rs.getString("source_path"),
                rs.getString("status")));
  }

  public Optional<ProposalRow> findProposal(UUID id) {
    List<ProposalRow> rows =
        jdbc.query(
            """
            SELECT p.id, p.library_id, l.code AS library_code, p.title, p.source_path, p.status
            FROM library_ingestion_proposal p
            JOIN catalog_library l ON l.id = p.library_id
            WHERE p.id = ?
            """,
            (rs, i) ->
                new ProposalRow(
                    rs.getObject("id", UUID.class),
                    rs.getObject("library_id", UUID.class),
                    rs.getString("library_code"),
                    rs.getString("title"),
                    rs.getString("source_path"),
                    rs.getString("status")),
            id);
    return rows.stream().findFirst();
  }

  public int decideProposal(UUID id, String status) {
    return jdbc.update(
        "UPDATE library_ingestion_proposal SET status = ? WHERE id = ? AND status = 'PENDING'",
        status,
        id);
  }

  public List<CollectionRow> findCollections() {
    return jdbc.query(
        "SELECT id, owner_subject, name, tier, revision_number FROM catalog_collection ORDER BY"
            + " name",
        (rs, i) ->
            new CollectionRow(
                rs.getObject("id", UUID.class),
                rs.getString("owner_subject"),
                rs.getString("name"),
                rs.getString("tier"),
                rs.getInt("revision_number")));
  }

  public List<CollectionRow> findCollectionsForSubject(String subject) {
    return jdbc.query(
        """
        SELECT DISTINCT c.id, c.owner_subject, c.name, c.tier, c.revision_number
        FROM catalog_collection c
        LEFT JOIN collection_acl a ON a.collection_id = c.id AND a.grantee_subject = ?
        WHERE c.owner_subject = ? OR c.tier = 'PUBLIC' OR a.grantee_subject IS NOT NULL
        ORDER BY c.name
        """,
        (rs, i) ->
            new CollectionRow(
                rs.getObject("id", UUID.class),
                rs.getString("owner_subject"),
                rs.getString("name"),
                rs.getString("tier"),
                rs.getInt("revision_number")),
        subject,
        subject);
  }

  public Optional<CollectionRow> findCollection(UUID id) {
    List<CollectionRow> rows =
        jdbc.query(
            "SELECT id, owner_subject, name, tier, revision_number FROM catalog_collection WHERE id"
                + " = ?",
            (rs, i) ->
                new CollectionRow(
                    rs.getObject("id", UUID.class),
                    rs.getString("owner_subject"),
                    rs.getString("name"),
                    rs.getString("tier"),
                    rs.getInt("revision_number")),
            id);
    return rows.stream().findFirst();
  }

  public void createCollection(UUID id, String ownerSubject, String name, String tier) {
    jdbc.update(
        "INSERT INTO catalog_collection (id, owner_subject, name, tier, revision_number)"
            + " VALUES (?, ?, ?, ?, 1)",
        id,
        ownerSubject,
        name,
        tier);
  }

  public void upsertCollectionAcl(UUID collectionId, String granteeSubject, String accessLevel) {
    jdbc.update(
        """
        INSERT INTO collection_acl (collection_id, grantee_subject, access_level)
        VALUES (?, ?, ?)
        ON CONFLICT (collection_id, grantee_subject)
        DO UPDATE SET access_level = EXCLUDED.access_level
        """,
        collectionId,
        granteeSubject,
        accessLevel);
  }

  public boolean hasCollectionWriteAccess(UUID collectionId, String subject) {
    Integer count =
        jdbc.queryForObject(
            "SELECT COUNT(*) FROM collection_acl WHERE collection_id = ? AND grantee_subject = ?"
                + " AND access_level = 'RW'",
            Integer.class,
            collectionId,
            subject);
    return count != null && count > 0;
  }

  public Optional<Integer> publishCollection(UUID id) {
    List<Integer> revs =
        jdbc.query(
            "UPDATE catalog_collection SET revision_number = revision_number + 1 WHERE id = ?"
                + " RETURNING revision_number",
            (rs, i) -> rs.getInt(1),
            id);
    return revs.stream().findFirst();
  }

  public void recordCollectionRevision(
      UUID revisionId, UUID collectionId, int revisionNumber, String publishedBy) {
    jdbc.update(
        """
        INSERT INTO collection_revision (id, collection_id, revision_number, items_json, published_by, published_at)
        SELECT ?, id, ?, items_json, ?, NOW()
        FROM catalog_collection
        WHERE id = ?
        """,
        revisionId,
        revisionNumber,
        publishedBy,
        collectionId);
  }
}
