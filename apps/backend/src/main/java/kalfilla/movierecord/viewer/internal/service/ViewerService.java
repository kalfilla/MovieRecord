package kalfilla.movierecord.viewer.internal.service;

import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;
import kalfilla.movierecord.security.ApiException;
import kalfilla.movierecord.viewer.internal.repository.ViewerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;

@RequiredArgsConstructor
public class ViewerService {
  private static final String PBKDF2_ALGORITHM = "PBKDF2WithHmacSHA256";
  private static final int PBKDF2_ITERATIONS = 120_000;
  private static final int PBKDF2_KEY_BITS = 256;
  private static final int PIN_MAX_ATTEMPTS = 5;
  private static final Duration PIN_LOCK_DURATION = Duration.ofMinutes(15);
  private static final SecureRandom SECURE_RANDOM = new SecureRandom();

  private final ViewerRepository repository;

  public record PinVerificationResult(
      UUID profileId, boolean verified, int failedAttempts, Instant lockedUntil) {}

  public record StreamSlice(
      MediaType contentType, byte[] body, boolean partial, int start, int end, int totalLength) {}

  public List<ViewerRepository.ViewerProfileRow> viewerProfiles(String subject, boolean isAdmin) {
    if (isAdmin) {
      return repository.findViewerProfiles();
    }
    return repository.findViewerProfilesForSubject(subject);
  }

  public ViewerRepository.ViewerProfileRow createViewerProfile(
      String ownerSubject, String displayName, String avatar, boolean kidsMode, String pin) {
    String normalizedName = requireNonBlank(displayName, "displayName", "INVALID_VIEWER_PROFILE");
    String normalizedAvatar = (avatar == null || avatar.isBlank()) ? "avatar-1" : avatar.trim();
    String pinHash = (pin == null || pin.isBlank()) ? null : hashPin(pin);
    UUID id = UUID.randomUUID();
    repository.createViewerProfile(
        id, ownerSubject, normalizedName, normalizedAvatar, pinHash, kidsMode);
    return new ViewerRepository.ViewerProfileRow(
        id, normalizedName, normalizedAvatar, kidsMode, pinHash != null);
  }

  public PinVerificationResult verifyViewerProfilePin(
      UUID profileId, String callerSubject, boolean isAdmin, String pin) {
    var profile =
        repository
            .findViewerProfileSecurity(profileId)
            .orElseThrow(
                () ->
                    new ApiException(
                        HttpStatus.NOT_FOUND,
                        "VIEWER_PROFILE_NOT_FOUND",
                        "Viewer profile not found",
                        Map.of()));
    if (!isAdmin && !callerSubject.equals(profile.ownerSubject())) {
      throw new ApiException(
          HttpStatus.FORBIDDEN,
          "FORBIDDEN",
          "Only the profile owner or an administrator can verify the PIN",
          Map.of());
    }
    Instant now = Instant.now();
    if (profile.pinLockedUntil() != null && profile.pinLockedUntil().isAfter(now)) {
      throw new ApiException(
          HttpStatus.TOO_MANY_REQUESTS,
          "PIN_LOCKED",
          "PIN verification is temporarily locked due to too many failed attempts",
          Map.of("lockedUntil", profile.pinLockedUntil().toString()));
    }
    if (profile.pinHash() == null || profile.pinHash().isBlank()) {
      return new PinVerificationResult(profileId, true, 0, null);
    }
    boolean matched = pin != null && verifyPin(pin, profile.pinHash());
    if (matched) {
      repository.updateViewerProfilePinState(profileId, 0, null);
      return new PinVerificationResult(profileId, true, 0, null);
    }
    int attempts = profile.failedPinAttempts() + 1;
    if (attempts >= PIN_MAX_ATTEMPTS) {
      Instant lockedUntil = now.plus(PIN_LOCK_DURATION);
      repository.updateViewerProfilePinState(profileId, attempts, lockedUntil);
      throw new ApiException(
          HttpStatus.TOO_MANY_REQUESTS,
          "PIN_LOCKED",
          "PIN locked after " + PIN_MAX_ATTEMPTS + " consecutive failed attempts",
          Map.of(
              "lockedUntil", lockedUntil.toString(),
              "failedAttempts", String.valueOf(attempts)));
    }
    repository.updateViewerProfilePinState(profileId, attempts, null);
    throw new ApiException(
        HttpStatus.UNAUTHORIZED,
        "INVALID_PIN",
        "Incorrect PIN",
        Map.of(
            "failedAttempts", String.valueOf(attempts),
            "maxAttempts", String.valueOf(PIN_MAX_ATTEMPTS)));
  }

  public List<ViewerRepository.ViewerMediaRow> viewerItems() {
    return repository.findViewerMedia();
  }

  public StreamSlice prepareViewerStream(UUID id, String rangeHeader) {
    var item =
        repository
            .findViewerMedia(id)
            .orElseThrow(
                () ->
                    new ApiException(
                        HttpStatus.NOT_FOUND, "MEDIA_NOT_FOUND", "Media item not found", Map.of()));
    byte[] all = repository.syntheticStreamBytes(item);
    MediaType contentType = MediaType.parseMediaType(item.mimeType());

    if (rangeHeader != null && rangeHeader.startsWith("bytes=")) {
      long[] bounds = parseByteRange(rangeHeader, all.length);
      int start = (int) bounds[0];
      int end = (int) bounds[1];
      int len = end - start + 1;
      byte[] slice = new byte[len];
      System.arraycopy(all, start, slice, 0, len);
      return new StreamSlice(contentType, slice, true, start, end, all.length);
    }

    return new StreamSlice(contentType, all, false, 0, Math.max(0, all.length - 1), all.length);
  }

  private static String requireNonBlank(String value, String field, String errorCode) {
    if (value == null || value.isBlank()) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          errorCode,
          field + " must not be blank",
          Map.of(field, "must not be blank"));
    }
    return value.trim();
  }

  private static String hashPin(String pin) {
    byte[] salt = new byte[16];
    SECURE_RANDOM.nextBytes(salt);
    byte[] hash = derivePbkdf2(pin.toCharArray(), salt, PBKDF2_ITERATIONS, PBKDF2_KEY_BITS);
    Base64.Encoder encoder = Base64.getEncoder();
    return "pbkdf2$"
        + PBKDF2_ITERATIONS
        + "$"
        + encoder.encodeToString(salt)
        + "$"
        + encoder.encodeToString(hash);
  }

  private static boolean verifyPin(String pin, String storedHash) {
    String[] parts = storedHash.split("\\$");
    if (parts.length != 4 || !"pbkdf2".equals(parts[0])) {
      return false;
    }
    try {
      int iterations = Integer.parseInt(parts[1]);
      byte[] salt = Base64.getDecoder().decode(parts[2]);
      byte[] expected = Base64.getDecoder().decode(parts[3]);
      byte[] actual = derivePbkdf2(pin.toCharArray(), salt, iterations, expected.length * 8);
      return MessageDigest.isEqual(expected, actual);
    } catch (IllegalArgumentException ex) {
      return false;
    }
  }

  private static byte[] derivePbkdf2(char[] pin, byte[] salt, int iterations, int keyBits) {
    try {
      PBEKeySpec spec = new PBEKeySpec(pin, salt, iterations, keyBits);
      try {
        SecretKeyFactory factory = SecretKeyFactory.getInstance(PBKDF2_ALGORITHM);
        return factory.generateSecret(spec).getEncoded();
      } finally {
        spec.clearPassword();
      }
    } catch (GeneralSecurityException ex) {
      throw new IllegalStateException("Failed to derive PBKDF2 PIN hash", ex);
    }
  }

  private static long[] parseByteRange(String rangeHeader, int totalLength) {
    if (totalLength <= 0) {
      throw rangeNotSatisfiable(totalLength);
    }
    String spec = rangeHeader.substring("bytes=".length()).split(",", -1)[0].trim();
    int dash = spec.indexOf('-');
    if (dash < 0 || spec.indexOf('-', dash + 1) >= 0) {
      throw rangeNotSatisfiable(totalLength);
    }
    String startPart = spec.substring(0, dash).trim();
    String endPart = spec.substring(dash + 1).trim();
    if (startPart.isEmpty() && endPart.isEmpty()) {
      throw rangeNotSatisfiable(totalLength);
    }
    try {
      long start;
      long end;
      if (startPart.isEmpty()) {
        long suffix = Long.parseLong(endPart);
        if (suffix <= 0) {
          throw rangeNotSatisfiable(totalLength);
        }
        start = Math.max(0L, totalLength - suffix);
        end = totalLength - 1L;
      } else {
        start = Long.parseLong(startPart);
        end =
            endPart.isEmpty()
                ? totalLength - 1L
                : Math.min(totalLength - 1L, Long.parseLong(endPart));
      }
      if (start < 0 || end < 0 || start >= totalLength || start > end) {
        throw rangeNotSatisfiable(totalLength);
      }
      return new long[] {start, end};
    } catch (NumberFormatException ex) {
      throw rangeNotSatisfiable(totalLength);
    }
  }

  private static ApiException rangeNotSatisfiable(int totalLength) {
    return new ApiException(
        HttpStatus.REQUESTED_RANGE_NOT_SATISFIABLE,
        "RANGE_NOT_SATISFIABLE",
        "Requested byte range cannot be satisfied",
        Map.of(),
        Map.of(HttpHeaders.CONTENT_RANGE, "bytes */" + totalLength));
  }
}
