package kalfilla.movierecord.manager.internal.config;

import java.util.UUID;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.jdbc.core.JdbcTemplate;

@Configuration(proxyBeanMethods = false)
@Profile("dev")
public class ManagerDevSeedConfig {
  @Bean
  ApplicationRunner seedManagerDevData(JdbcTemplate jdbc) {
    return args -> seedDevFixturesIfEmpty(jdbc);
  }

  private static void seedDevFixturesIfEmpty(JdbcTemplate jdbc) {
    if (count(jdbc, "storage_unit") == 0) {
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
    if (count(jdbc, "discovery_agent") == 0) {
      jdbc.update(
          "INSERT INTO discovery_agent (id, name, host_label, token_hash, allow_mutations, status,"
              + " allowed_roots_json, last_heartbeat_at) VALUES (?, 'local-agent-01',"
              + " 'LOCAL-WORKSTATION', 'dev-synthetic-hash', FALSE, 'ONLINE',"
              + " '[\"/mnt/media-rw\",\"/mnt/archive-ro\"]'::jsonb, NOW())",
          UUID.randomUUID());
    }
    if (count(jdbc, "durable_job") == 0) {
      UUID job1 = UUID.randomUUID();
      jdbc.update(
          "INSERT INTO durable_job (id, job_type, status, progress_pct, lease_owner, fencing_token)"
              + " VALUES (?, 'STORAGE_SCAN', 'RUNNING', 68, 'local-agent-01', 14)",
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
    if (count(jdbc, "master_entry") == 0) {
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
    if (countWhere(jdbc, "master_entry", "category = 'ACCESS_GROUP'") == 0) {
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
    if (count(jdbc, "catalog_library") == 0) {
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
    if (count(jdbc, "catalog_collection") == 0) {
      jdbc.update(
          "INSERT INTO catalog_collection (id, owner_subject, name, tier, revision_number) VALUES"
              + " (?, 'dev-admin', 'Studio Ghibli', 'PUBLIC', 14)",
          UUID.randomUUID());
      jdbc.update(
          "INSERT INTO catalog_collection (id, owner_subject, name, tier, revision_number) VALUES"
              + " (?, 'dev-admin', 'Familia · Fin de Semana', 'SHARED', 6)",
          UUID.randomUUID());
    }
    if (count(jdbc, "viewer_profile") == 0) {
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
    if (count(jdbc, "viewer_media_item") == 0) {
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

  private static int count(JdbcTemplate jdbc, String table) {
    Integer value = jdbc.queryForObject("SELECT COUNT(*) FROM " + table, Integer.class);
    return value == null ? 0 : value;
  }

  private static int countWhere(JdbcTemplate jdbc, String table, String whereClause) {
    Integer value =
        jdbc.queryForObject(
            "SELECT COUNT(*) FROM " + table + " WHERE " + whereClause, Integer.class);
    return value == null ? 0 : value;
  }
}
