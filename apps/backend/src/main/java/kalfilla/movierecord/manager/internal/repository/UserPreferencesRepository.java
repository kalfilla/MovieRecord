package kalfilla.movierecord.manager.internal.repository;

import java.util.Optional;
import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;

@RequiredArgsConstructor
public class UserPreferencesRepository {
  private final JdbcTemplate db;

  public Optional<String> findPreferencesJson(String subject) {
    String json =
        db.query(
            "SELECT preferences::text FROM manager_user WHERE subject = ?",
            rs -> rs.next() ? rs.getString(1) : null,
            subject);
    return Optional.ofNullable(json);
  }

  public Optional<String> mergePreferencesJson(String subject, String patchJson) {
    String merged =
        db.queryForObject(
            "INSERT INTO manager_user (subject, preferences) VALUES (?, CAST(? AS jsonb)) ON"
                + " CONFLICT (subject) DO UPDATE SET preferences ="
                + " COALESCE(manager_user.preferences, '{}'::jsonb) || EXCLUDED.preferences"
                + " RETURNING preferences::text",
            String.class,
            subject,
            patchJson);
    return Optional.ofNullable(merged);
  }
}
