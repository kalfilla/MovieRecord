package kalfilla.movierecord.jobs.internal.repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;

@RequiredArgsConstructor
public class JobsRepository {
  private final JdbcTemplate jdbc;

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

  private static JobRow mapJob(ResultSet rs) throws SQLException {
    return new JobRow(
        rs.getObject("id", UUID.class),
        rs.getString("job_type"),
        rs.getString("status"),
        rs.getInt("progress_pct"),
        rs.getString("lease_owner"),
        rs.getLong("fencing_token"));
  }
}
