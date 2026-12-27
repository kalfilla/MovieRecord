package kalfilla.movierecord.viewer.internal.repository;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;

@RequiredArgsConstructor
public class ViewerRepository {
  private final JdbcTemplate jdbc;

  public record ViewerProfileRow(
      UUID id, String displayName, String avatar, boolean kidsMode, boolean pinProtected) {}

  public record ViewerProfileSecurityRow(
      UUID id,
      String ownerSubject,
      String pinHash,
      int failedPinAttempts,
      Instant pinLockedUntil) {}

  public record ViewerMediaRow(
      UUID id,
      String title,
      String mediaKind,
      String mimeType,
      String summary,
      String inlineContent) {}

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

  public void createViewerProfile(
      UUID id,
      String ownerSubject,
      String displayName,
      String avatar,
      String pinHash,
      boolean kidsMode) {
    jdbc.update(
        """
        INSERT INTO viewer_profile (id, owner_subject, display_name, avatar, pin_hash, kids_mode, failed_pin_attempts, pin_locked_until)
        VALUES (?, ?, ?, ?, ?, ?, 0, NULL)
        """,
        id,
        ownerSubject,
        displayName,
        avatar,
        pinHash,
        kidsMode);
  }

  public Optional<ViewerProfileSecurityRow> findViewerProfileSecurity(UUID id) {
    List<ViewerProfileSecurityRow> rows =
        jdbc.query(
            """
            SELECT id, owner_subject, pin_hash, failed_pin_attempts, pin_locked_until
            FROM viewer_profile
            WHERE id = ?
            """,
            (rs, i) ->
                new ViewerProfileSecurityRow(
                    rs.getObject("id", UUID.class),
                    rs.getString("owner_subject"),
                    rs.getString("pin_hash"),
                    rs.getInt("failed_pin_attempts"),
                    rs.getTimestamp("pin_locked_until") == null
                        ? null
                        : rs.getTimestamp("pin_locked_until").toInstant()),
            id);
    return rows.stream().findFirst();
  }

  public void updateViewerProfilePinState(UUID id, int failedAttempts, Instant lockedUntil) {
    jdbc.update(
        """
        UPDATE viewer_profile
        SET failed_pin_attempts = ?, pin_locked_until = ?
        WHERE id = ?
        """,
        failedAttempts,
        lockedUntil == null ? null : Timestamp.from(lockedUntil),
        id);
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
}
