package kalfilla.movierecord.storage.internal.repository;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;
import java.util.List;
import java.util.Map;
import kalfilla.movierecord.storage.StorageRoot;

public record MockStorageSnapshot(
    boolean available,
    String reason,
    Map<String, List<List<String>>> rootsById,
    List<StorageRoot> rootSummaries) {

  private static final HexFormat HEX = HexFormat.of();

  public static String sha256Hex(String value) {
    try {
      MessageDigest digest = MessageDigest.getInstance("SHA-256");
      return HEX.formatHex(digest.digest(value.getBytes(StandardCharsets.UTF_8)));
    } catch (NoSuchAlgorithmException ex) {
      throw new IllegalStateException("SHA-256 algorithm unavailable", ex);
    }
  }
}
