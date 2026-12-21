package kalfilla.movierecord.manager.internal.repository;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;

@RequiredArgsConstructor
public class AvatarRepository {
  private final JdbcTemplate db;

  public String findAvatar(String subject) {
    return db.query(
        "SELECT avatar FROM manager_avatar WHERE subject=?",
        rs -> rs.next() ? rs.getString(1) : "avatar-1",
        subject);
  }

  public boolean hasImage(String subject) {
    return Boolean.TRUE.equals(
        db.query(
            "SELECT image FROM manager_avatar WHERE subject=?",
            rs -> rs.next() && rs.getBytes(1) != null,
            subject));
  }

  public void upsertAvatar(String subject, String avatar) {
    db.update(
        "INSERT INTO manager_avatar(subject, avatar) VALUES (?, ?) ON CONFLICT(subject) DO UPDATE"
            + " SET avatar=EXCLUDED.avatar",
        subject,
        avatar);
  }

  public byte[] findImage(String subject) {
    return db.query(
        "SELECT image FROM manager_avatar WHERE subject=?",
        rs -> rs.next() ? rs.getBytes(1) : null,
        subject);
  }

  public void upsertCustomImage(String subject, byte[] image) {
    db.update(
        "INSERT INTO manager_avatar(subject, avatar, image) VALUES (?, 'custom', ?) ON"
            + " CONFLICT(subject) DO UPDATE SET avatar='custom', image=EXCLUDED.image",
        subject,
        image);
  }

  public void deleteCustomImage(String subject) {
    db.update(
        "UPDATE manager_avatar SET image=NULL, avatar=CASE WHEN avatar='custom' THEN 'avatar-1'"
            + " ELSE avatar END WHERE subject=?",
        subject);
  }
}
