package kalfilla.movierecord.tv.internal.repository;

import java.sql.Connection;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import javax.sql.DataSource;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
public class TvRepository {
  private final DataSource dataSource;

  public record TvRow(String id, String label) {}

  public Optional<TvRow> findByTokenHash(String tokenHash) throws SQLException {
    try (Connection db = dataSource.getConnection();
        var s = db.prepareStatement("SELECT id,label FROM televisions WHERE token_hash=?")) {
      s.setString(1, tokenHash);
      try (var rows = s.executeQuery()) {
        if (!rows.next()) {
          return Optional.empty();
        }
        return Optional.of(new TvRow(rows.getString(1), rows.getString(2)));
      }
    }
  }

  public void insert(String id, String ownerId, String label, String tokenHash)
      throws SQLException {
    try (Connection db = dataSource.getConnection();
        var s =
            db.prepareStatement(
                "INSERT INTO televisions(id,owner_id,label,token_hash) VALUES(?,?,?,?)")) {
      s.setString(1, id);
      s.setString(2, ownerId);
      s.setString(3, label);
      s.setString(4, tokenHash);
      s.executeUpdate();
    }
  }

  public boolean existsByIdAndOwner(String id, String ownerId) throws SQLException {
    try (Connection db = dataSource.getConnection();
        var s = db.prepareStatement("SELECT id FROM televisions WHERE id=? AND owner_id=?")) {
      s.setString(1, id);
      s.setString(2, ownerId);
      try (var rows = s.executeQuery()) {
        return rows.next();
      }
    }
  }

  public void deleteByIdAndOwner(String id, String ownerId) throws SQLException {
    try (Connection db = dataSource.getConnection();
        var s = db.prepareStatement("DELETE FROM televisions WHERE id=? AND owner_id=?")) {
      s.setString(1, id);
      s.setString(2, ownerId);
      s.executeUpdate();
    }
  }

  public List<TvRow> findAllByOwner(String ownerId) throws SQLException {
    List<TvRow> result = new ArrayList<>();
    try (Connection db = dataSource.getConnection();
        var s =
            db.prepareStatement(
                "SELECT id,label FROM televisions WHERE owner_id=? ORDER BY label,id")) {
      s.setString(1, ownerId);
      try (var rows = s.executeQuery()) {
        while (rows.next()) {
          result.add(new TvRow(rows.getString(1), rows.getString(2)));
        }
      }
    }
    return result;
  }
}
