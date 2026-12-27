package kalfilla.movierecord.storage.internal.repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;

@RequiredArgsConstructor
public class StorageDomainRepository {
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

  public record AgentPairingTokenRow(
      UUID id,
      String codeHash,
      String agentName,
      String serverUrl,
      String createdBy,
      Instant expiresAt,
      Instant redeemedAt,
      UUID agentId) {}

  public record ActiveAgentAuthRow(UUID id, String name, String serverUrl) {}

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

  public void createPairingToken(
      UUID id,
      String codeHash,
      String agentName,
      String serverUrl,
      String createdBy,
      Instant expiresAt) {
    jdbc.update(
        """
        INSERT INTO agent_pairing_token (id, code_hash, agent_name, server_url, created_by, expires_at)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        id,
        codeHash,
        agentName,
        serverUrl,
        createdBy,
        Timestamp.from(expiresAt));
  }

  public Optional<AgentPairingTokenRow> findPairingTokenByHash(String codeHash) {
    List<AgentPairingTokenRow> rows =
        jdbc.query(
            """
            SELECT id, code_hash, agent_name, server_url, created_by, expires_at, redeemed_at, agent_id
            FROM agent_pairing_token
            WHERE code_hash = ?
            """,
            (rs, i) ->
                new AgentPairingTokenRow(
                    rs.getObject("id", UUID.class),
                    rs.getString("code_hash"),
                    rs.getString("agent_name"),
                    rs.getString("server_url"),
                    rs.getString("created_by"),
                    rs.getTimestamp("expires_at").toInstant(),
                    rs.getTimestamp("redeemed_at") == null
                        ? null
                        : rs.getTimestamp("redeemed_at").toInstant(),
                    rs.getObject("agent_id", UUID.class)),
            codeHash);
    return rows.stream().findFirst();
  }

  public int redeemPairingToken(UUID tokenId, UUID agentId) {
    return jdbc.update(
        """
        UPDATE agent_pairing_token
        SET redeemed_at = NOW(), agent_id = ?
        WHERE id = ? AND redeemed_at IS NULL AND expires_at > NOW()
        """,
        agentId,
        tokenId);
  }

  public void createPairedAgent(
      UUID id,
      String name,
      String hostLabel,
      String tokenHash,
      String serverUrl,
      String allowedRootsJson) {
    String safeRoots =
        (allowedRootsJson == null || allowedRootsJson.isBlank()) ? "[]" : allowedRootsJson;
    jdbc.update(
        """
        INSERT INTO discovery_agent (id, name, host_label, token_hash, server_url, allow_mutations, status, allowed_roots_json, last_heartbeat_at, revoked_at)
        VALUES (?, ?, ?, ?, ?, FALSE, 'ONLINE', ?::jsonb, NOW(), NULL)
        """,
        id,
        name,
        hostLabel,
        tokenHash,
        serverUrl,
        safeRoots);
  }

  public Optional<ActiveAgentAuthRow> findActiveAgentByTokenHash(String tokenHash) {
    List<ActiveAgentAuthRow> rows =
        jdbc.query(
            """
            SELECT id, name, server_url
            FROM discovery_agent
            WHERE token_hash = ? AND revoked_at IS NULL
            """,
            (rs, i) ->
                new ActiveAgentAuthRow(
                    rs.getObject("id", UUID.class),
                    rs.getString("name"),
                    rs.getString("server_url")),
            tokenHash);
    return rows.stream().findFirst();
  }

  public int recordAuthenticatedHeartbeat(
      UUID id, String allowedRootsJson, Boolean allowMutations, String hostLabel) {
    if (allowedRootsJson != null && allowMutations != null && hostLabel != null) {
      return jdbc.update(
          """
          UPDATE discovery_agent
          SET status = 'ONLINE',
              last_heartbeat_at = NOW(),
              allowed_roots_json = ?::jsonb,
              allow_mutations = ?,
              host_label = ?
          WHERE id = ? AND revoked_at IS NULL
          """,
          allowedRootsJson,
          allowMutations,
          hostLabel,
          id);
    }
    if (allowedRootsJson != null && allowMutations != null) {
      return jdbc.update(
          """
          UPDATE discovery_agent
          SET status = 'ONLINE',
              last_heartbeat_at = NOW(),
              allowed_roots_json = ?::jsonb,
              allow_mutations = ?
          WHERE id = ? AND revoked_at IS NULL
          """,
          allowedRootsJson,
          allowMutations,
          id);
    }
    if (allowedRootsJson != null) {
      return jdbc.update(
          """
          UPDATE discovery_agent
          SET status = 'ONLINE',
              last_heartbeat_at = NOW(),
              allowed_roots_json = ?::jsonb
          WHERE id = ? AND revoked_at IS NULL
          """,
          allowedRootsJson,
          id);
    }
    if (allowMutations != null) {
      return jdbc.update(
          """
          UPDATE discovery_agent
          SET status = 'ONLINE',
              last_heartbeat_at = NOW(),
              allow_mutations = ?
          WHERE id = ? AND revoked_at IS NULL
          """,
          allowMutations,
          id);
    }
    return jdbc.update(
        """
        UPDATE discovery_agent
        SET status = 'ONLINE',
            last_heartbeat_at = NOW()
        WHERE id = ? AND revoked_at IS NULL
        """,
        id);
  }

  public int revokeAgent(UUID id) {
    return jdbc.update(
        """
        UPDATE discovery_agent
        SET status = 'REVOKED', revoked_at = NOW()
        WHERE id = ?
        """,
        id);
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
