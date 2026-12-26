package kalfilla.movierecord.manager.internal.repository;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;

@RequiredArgsConstructor
public class ManagerDomainRepository {
  private final JdbcTemplate jdbc;

  public record StorageUnitRow(
      UUID id,
      String code,
      String label,
      String mountPath,
      String accessMode,
      String status,
      Long totalBytes,
      Long freeBytes) {}

  public record DiscoveryAgentRow(
      UUID id,
      String name,
      String hostLabel,
      boolean allowMutations,
      String status,
      String allowedRootsJson,
      Instant lastHeartbeatAt) {}

  public record JobRow(
      UUID id,
      String jobType,
      String status,
      int progressPct,
      String leaseOwner,
      long fencingToken) {}

  public record NormalizationItemRow(
      UUID id,
      UUID jobId,
      String originalPath,
      String proposedPath,
      String ruleSource,
      String blockedReason,
      String quarantineState,
      boolean reviewed) {}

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

  public record ViewerProfileRow(
      UUID id, String displayName, String avatar, boolean kidsMode, boolean pinProtected) {}

  public record ViewerMediaRow(
      UUID id,
      String title,
      String mediaKind,
      String mimeType,
      String summary,
      String inlineContent) {}

  public List<StorageUnitRow> findStorageUnits() {
    return jdbc.query(
        "SELECT id, code, label, mount_path, access_mode, status, total_bytes, free_bytes FROM"
            + " storage_unit ORDER BY code",
        (rs, i) -> mapUnit(rs));
  }

  public Optional<StorageUnitRow> findStorageUnit(UUID id) {
    List<StorageUnitRow> rows =
        jdbc.query(
            "SELECT id, code, label, mount_path, access_mode, status, total_bytes, free_bytes FROM"
                + " storage_unit WHERE id = ?",
            (rs, i) -> mapUnit(rs),
            id);
    return rows.stream().findFirst();
  }

  public void recordMovePlan(
      UUID id, UUID sourceId, UUID targetId, String sourcePath, String targetPath, String mode) {
    jdbc.update(
        "INSERT INTO storage_move_plan (id, source_unit_id, target_unit_id, source_path,"
            + " target_path, mode, status) VALUES (?, ?, ?, ?, ?, ?, 'PLANNED')",
        id,
        sourceId,
        targetId,
        sourcePath,
        targetPath,
        mode);
  }

  public List<DiscoveryAgentRow> findAgents() {
    return jdbc.query(
        "SELECT id, name, host_label, allow_mutations, status, allowed_roots_json::text,"
            + " last_heartbeat_at FROM discovery_agent ORDER BY name",
        (rs, i) ->
            new DiscoveryAgentRow(
                rs.getObject("id", UUID.class),
                rs.getString("name"),
                rs.getString("host_label"),
                rs.getBoolean("allow_mutations"),
                rs.getString("status"),
                rs.getString("allowed_roots_json"),
                rs.getTimestamp("last_heartbeat_at") == null
                    ? null
                    : rs.getTimestamp("last_heartbeat_at").toInstant()));
  }

  public int recordHeartbeat(UUID id) {
    return jdbc.update(
        "UPDATE discovery_agent SET status = 'ONLINE', last_heartbeat_at = NOW() WHERE id = ?", id);
  }

  public List<JobRow> findJobs() {
    return jdbc.query(
        "SELECT id, job_type, status, progress_pct, lease_owner, fencing_token FROM durable_job"
            + " ORDER BY created_at DESC",
        (rs, i) -> mapJob(rs));
  }

  public Optional<JobRow> findJob(UUID id) {
    List<JobRow> rows =
        jdbc.query(
            "SELECT id, job_type, status, progress_pct, lease_owner, fencing_token FROM durable_job"
                + " WHERE id = ?",
            (rs, i) -> mapJob(rs),
            id);
    return rows.stream().findFirst();
  }

  public Optional<JobRow> findJobByIdempotencyKey(String idempotencyKey) {
    List<JobRow> rows =
        jdbc.query(
            "SELECT id, job_type, status, progress_pct, lease_owner, fencing_token FROM durable_job"
                + " WHERE idempotency_key = ?",
            (rs, i) -> mapJob(rs),
            idempotencyKey);
    return rows.stream().findFirst();
  }

  public void createJob(
      UUID id, String jobType, String payloadJson, String idempotencyKey, UUID parentJobId) {
    String safePayload = (payloadJson == null || payloadJson.isBlank()) ? "{}" : payloadJson;
    jdbc.update(
        """
        INSERT INTO durable_job (id, job_type, status, progress_pct, payload_json, idempotency_key, parent_job_id, attempt_count, max_attempts, fencing_token)
        VALUES (?, ?, 'QUEUED', 0, ?::jsonb, ?, ?, 0, 3, 1)
        """,
        id,
        jobType,
        safePayload,
        idempotencyKey,
        parentJobId);
  }

  public int cancelJob(UUID id) {
    return jdbc.update(
        """
        UPDATE durable_job
        SET status = 'CANCELLED', cancel_requested_at = NOW(), updated_at = NOW()
        WHERE id = ? AND status IN ('PENDING', 'QUEUED', 'RUNNING')
        """,
        id);
  }

  public int retryJob(UUID id) {
    return jdbc.update(
        """
        UPDATE durable_job
        SET status = 'QUEUED',
            attempt_count = attempt_count + 1,
            progress_pct = 0,
            error_code = NULL,
            cancel_requested_at = NULL,
            lease_owner = NULL,
            lease_expires_at = NULL,
            fencing_token = fencing_token + 1,
            updated_at = NOW()
        WHERE id = ? AND status IN ('FAILED', 'CANCELLED')
        """,
        id);
  }

  public List<NormalizationItemRow> findNormalizationItems() {
    return jdbc.query(
        "SELECT id, job_id, original_path, proposed_path, rule_source, blocked_reason,"
            + " quarantine_state, reviewed FROM normalization_plan_item ORDER BY original_path",
        (rs, i) ->
            new NormalizationItemRow(
                rs.getObject("id", UUID.class),
                rs.getObject("job_id", UUID.class),
                rs.getString("original_path"),
                rs.getString("proposed_path"),
                rs.getString("rule_source"),
                rs.getString("blocked_reason"),
                rs.getString("quarantine_state"),
                rs.getBoolean("reviewed")));
  }

  public int quarantineItem(UUID itemId) {
    return jdbc.update(
        "UPDATE normalization_plan_item SET quarantine_state = 'QUARANTINE', reviewed = TRUE WHERE"
            + " id = ?",
        itemId);
  }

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

  public List<ViewerProfileRow> findViewerProfiles() {
    return jdbc.query(
        "SELECT id, display_name, avatar, kids_mode, (pin_hash IS NOT NULL AND pin_hash <> '') AS"
            + " pin_protected FROM viewer_profile ORDER BY display_name",
        (rs, i) ->
            new ViewerProfileRow(
                rs.getObject("id", UUID.class),
                rs.getString("display_name"),
                rs.getString("avatar"),
                rs.getBoolean("kids_mode"),
                rs.getBoolean("pin_protected")));
  }

  public List<ViewerProfileRow> findViewerProfilesForSubject(String subject) {
    return jdbc.query(
        "SELECT id, display_name, avatar, kids_mode, (pin_hash IS NOT NULL AND pin_hash <> '') AS"
            + " pin_protected FROM viewer_profile WHERE owner_subject = ? ORDER BY display_name",
        (rs, i) ->
            new ViewerProfileRow(
                rs.getObject("id", UUID.class),
                rs.getString("display_name"),
                rs.getString("avatar"),
                rs.getBoolean("kids_mode"),
                rs.getBoolean("pin_protected")),
        subject);
  }

  public List<ViewerMediaRow> findViewerMedia() {
    return jdbc.query(
        "SELECT id, title, media_kind, mime_type, summary, inline_content FROM viewer_media_item"
            + " ORDER BY title",
        (rs, i) ->
            new ViewerMediaRow(
                rs.getObject("id", UUID.class),
                rs.getString("title"),
                rs.getString("media_kind"),
                rs.getString("mime_type"),
                rs.getString("summary"),
                rs.getString("inline_content")));
  }

  public Optional<ViewerMediaRow> findViewerMedia(UUID id) {
    List<ViewerMediaRow> rows =
        jdbc.query(
            "SELECT id, title, media_kind, mime_type, summary, inline_content FROM"
                + " viewer_media_item WHERE id = ?",
            (rs, i) ->
                new ViewerMediaRow(
                    rs.getObject("id", UUID.class),
                    rs.getString("title"),
                    rs.getString("media_kind"),
                    rs.getString("mime_type"),
                    rs.getString("summary"),
                    rs.getString("inline_content")),
            id);
    return rows.stream().findFirst();
  }

  public void seedDevFixturesIfEmpty() {
    if (count("storage_unit") == 0) {
      jdbc.update(
          "INSERT INTO storage_unit (id, code, label, mount_path, access_mode, status, total_bytes,"
              + " free_bytes) VALUES (?, 'MEDIA-NAS-01', 'Media NAS (RW)', '/mnt/media-rw', 'RW',"
              + " 'ONLINE', 4000000000000, 1200000000000)",
          UUID.randomUUID());
      jdbc.update(
          "INSERT INTO storage_unit (id, code, label, mount_path, access_mode, status, total_bytes,"
              + " free_bytes) VALUES (?, 'ARCHIVE-RO-02', 'Archive Disk (RO)', '/mnt/archive-ro',"
              + " 'RO', 'ONLINE', 2000000000000, NULL)",
          UUID.randomUUID());
    }
    if (count("discovery_agent") == 0) {
      jdbc.update(
          "INSERT INTO discovery_agent (id, name, host_label, token_hash, allow_mutations, status,"
              + " allowed_roots_json, last_heartbeat_at) VALUES (?, 'kals-win-agent-01',"
              + " 'KALSERVER-LOCAL', 'dev-synthetic-hash', FALSE, 'ONLINE',"
              + " '[\"/mnt/media-rw\",\"/mnt/archive-ro\"]'::jsonb, NOW())",
          UUID.randomUUID());
    }
    if (count("durable_job") == 0) {
      UUID job1 = UUID.randomUUID();
      jdbc.update(
          "INSERT INTO durable_job (id, job_type, status, progress_pct, lease_owner, fencing_token)"
              + " VALUES (?, 'STORAGE_SCAN', 'RUNNING', 68, 'kals-win-agent-01', 14)",
          job1);
      jdbc.update(
          "INSERT INTO durable_job (id, job_type, status, progress_pct, lease_owner, fencing_token)"
              + " VALUES (?, 'SERIES_GAP_REPORT', 'COMPLETED', 100, 'backend-runner', 22)",
          UUID.randomUUID());
      jdbc.update(
          "INSERT INTO normalization_plan_item (id, job_id, original_path, proposed_path,"
              + " rule_source, quarantine_state, reviewed) VALUES (?, ?,"
              + " '/Anime/One.Piece.1080p.mkv', '/Anime/One Piece/S01E01.mkv', 'DETERMINISTIC',"
              + " 'NONE', FALSE)",
          UUID.randomUUID(),
          job1);
      jdbc.update(
          "INSERT INTO normalization_plan_item (id, job_id, original_path, proposed_path,"
              + " rule_source, quarantine_state, reviewed) VALUES (?, ?,"
              + " '/Anime/Kimetsu_no_Yaiba_01.mkv', '/Anime/Kimetsu no Yaiba/S01E01.mkv',"
              + " 'UNTRUSTED_AI', 'NONE', FALSE)",
          UUID.randomUUID(),
          job1);
    }
    if (count("master_entry") == 0) {
      jdbc.update(
          "INSERT INTO master_entry (id, category, code, label) VALUES (?, 'CONTENT_TYPE', 'FILM',"
              + " 'Films / Películas')",
          UUID.randomUUID());
      jdbc.update(
          "INSERT INTO master_entry (id, category, code, label) VALUES (?, 'CONTENT_TYPE', 'ANIME',"
              + " 'Anime')",
          UUID.randomUUID());
      jdbc.update(
          "INSERT INTO master_entry (id, category, code, label) VALUES (?, 'PLATFORM', 'GBA', 'Game"
              + " Boy Advance')",
          UUID.randomUUID());
      jdbc.update(
          "INSERT INTO master_entry (id, category, code, label) VALUES (?, 'SIDECAR_EXT', 'NFO',"
              + " '.nfo (Kodi metadata)')",
          UUID.randomUUID());
    }
    if (countWhere("master_entry", "category = 'ACCESS_GROUP'") == 0) {
      jdbc.update(
          "INSERT INTO master_entry (id, category, code, label) VALUES (?, 'ACCESS_GROUP',"
              + " 'FAMILY', 'Family / Household')",
          UUID.randomUUID());
      jdbc.update(
          "INSERT INTO master_entry (id, category, code, label) VALUES (?, 'ACCESS_GROUP', 'KIDS',"
              + " 'Kids Profile (Filtered)')",
          UUID.randomUUID());
      jdbc.update(
          "INSERT INTO master_entry (id, category, code, label) VALUES (?, 'ACCESS_GROUP', 'ADMIN',"
              + " 'Catalog Administrators')",
          UUID.randomUUID());
    }
    if (count("catalog_library") == 0) {
      UUID films = UUID.randomUUID();
      UUID anime = UUID.randomUUID();
      jdbc.update(
          "INSERT INTO catalog_library (id, code, name, catalog_profile) VALUES (?, 'LIB-FILMS',"
              + " 'Películas', 'FILM')",
          films);
      jdbc.update(
          "INSERT INTO catalog_library (id, code, name, catalog_profile) VALUES (?, 'LIB-ANIME',"
              + " 'Anime', 'ANIME')",
          anime);
      jdbc.update(
          "INSERT INTO library_ingestion_proposal (id, library_id, title, source_path, status)"
              + " VALUES (?, ?, 'Synthetic Film (2026)', '/incoming/synth.mkv', 'PENDING')",
          UUID.randomUUID(),
          films);
      jdbc.update(
          "INSERT INTO library_ingestion_proposal (id, library_id, title, source_path, status)"
              + " VALUES (?, ?, 'One Piece · Batch 10', '/incoming/op10/', 'PENDING')",
          UUID.randomUUID(),
          anime);
    }
    if (count("catalog_collection") == 0) {
      jdbc.update(
          "INSERT INTO catalog_collection (id, owner_subject, name, tier, revision_number) VALUES"
              + " (?, 'dev-admin', 'Studio Ghibli', 'PUBLIC', 14)",
          UUID.randomUUID());
      jdbc.update(
          "INSERT INTO catalog_collection (id, owner_subject, name, tier, revision_number) VALUES"
              + " (?, 'dev-admin', 'Familia · Fin de Semana', 'SHARED', 6)",
          UUID.randomUUID());
    }
    if (count("viewer_profile") == 0) {
      jdbc.update(
          "INSERT INTO viewer_profile (id, owner_subject, display_name, avatar, pin_hash,"
              + " kids_mode) VALUES (?, 'dev-admin', 'Adultos', 'avatar-1', 'synthetic-pin-hash',"
              + " FALSE)",
          UUID.randomUUID());
      jdbc.update(
          "INSERT INTO viewer_profile (id, owner_subject, display_name, avatar, pin_hash,"
              + " kids_mode) VALUES (?, 'dev-admin', 'Infantil', 'avatar-3', NULL, TRUE)",
          UUID.randomUUID());
    }
    if (count("viewer_media_item") == 0) {
      jdbc.update(
          "INSERT INTO viewer_media_item (id, title, media_kind, mime_type, summary,"
              + " inline_content) VALUES (?, 'Synthetic Clip · Starfield Demo', 'video',"
              + " 'video/mp4', 'HTTP Range (206 Partial Content) streaming target.',"
              + " 'STARFIELD_SYNTHETIC_VIDEO_STREAM')",
          UUID.randomUUID());
      jdbc.update(
          "INSERT INTO viewer_media_item (id, title, media_kind, mime_type, summary,"
              + " inline_content) VALUES (?, 'Ambient Synth Track (Synthetic)', 'audio',"
              + " 'audio/mpeg', 'Audio playback strategy with seek support.',"
              + " 'STARFIELD_SYNTHETIC_AUDIO_STREAM')",
          UUID.randomUUID());
      jdbc.update(
          "INSERT INTO viewer_media_item (id, title, media_kind, mime_type, summary,"
              + " inline_content) VALUES (?, 'Release Notes & Sidecar README', 'markdown',"
              + " 'text/markdown', 'Safe sanitized text viewer for documentation and sidecars.', '#"
              + " MovieRecord Synthetic Notes\n\n"
              + "Rendered safely as text — never executing HTML or sidecar scripts.')",
          UUID.randomUUID());
      jdbc.update(
          "INSERT INTO viewer_media_item (id, title, media_kind, mime_type, summary,"
              + " inline_content) VALUES (?, 'Homebrew Sandbox Cartridge', 'game',"
              + " 'application/octet-stream', 'Opt-in Nostalgist isolated launcher (zero"
              + " copyrighted ROMs bundled).', NULL)",
          UUID.randomUUID());
    }
  }

  public byte[] syntheticStreamBytes(ViewerMediaRow row) {
    if ("video/mp4".equalsIgnoreCase(row.mimeType())) {
      ClassPathResource resource = new ClassPathResource("static/sample.mp4");
      try (InputStream in = resource.getInputStream()) {
        return in.readAllBytes();
      } catch (IOException ex) {
        // Fallback to inline synthetic bytes if classpath resource is missing
      }
    }
    String text = row.inlineContent() == null ? "SYNTHETIC_MEDIA" : row.inlineContent();
    return text.getBytes(StandardCharsets.UTF_8);
  }

  private int count(String table) {
    Integer value = jdbc.queryForObject("SELECT COUNT(*) FROM " + table, Integer.class);
    return value == null ? 0 : value;
  }

  private int countWhere(String table, String whereClause) {
    Integer value =
        jdbc.queryForObject(
            "SELECT COUNT(*) FROM " + table + " WHERE " + whereClause, Integer.class);
    return value == null ? 0 : value;
  }

  private static JobRow mapJob(ResultSet rs) throws SQLException {
    return new JobRow(
        rs.getObject("id", UUID.class),
        rs.getString("job_type"),
        rs.getString("status"),
        rs.getInt("progress_pct"),
        rs.getString("lease_owner"),
        rs.getLong("fencing_token"));
  }

  private static StorageUnitRow mapUnit(ResultSet rs) throws SQLException {
    long total = rs.getLong("total_bytes");
    Long totalObj = rs.wasNull() ? null : total;
    long free = rs.getLong("free_bytes");
    Long freeObj = rs.wasNull() ? null : free;
    return new StorageUnitRow(
        rs.getObject("id", UUID.class),
        rs.getString("code"),
        rs.getString("label"),
        rs.getString("mount_path"),
        rs.getString("access_mode"),
        rs.getString("status"),
        totalObj,
        freeObj);
  }
}
