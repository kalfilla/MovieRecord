package kalfilla.movierecord.storage.internal.service;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.regex.Pattern;
import kalfilla.movierecord.security.ApiException;
import kalfilla.movierecord.storage.internal.repository.StorageDomainRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

@RequiredArgsConstructor
public class StorageDomainService {
  private static final Pattern RESERVED_WINDOWS_NAME =
      Pattern.compile("^(?i)(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])$");
  private static final Pattern PATH_SEPARATOR = Pattern.compile("[\\\\/]");
  private static final Duration PAIRING_TOKEN_TTL = Duration.ofMinutes(15);
  private static final String PAIRING_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  private static final SecureRandom SECURE_RANDOM = new SecureRandom();
  private static final JsonMapper JSON_MAPPER = JsonMapper.builder().build();

  private final StorageDomainRepository repository;

  public record MovePlanResult(UUID id, String mode, String status) {}

  public record AgentHeartbeatResponseResult(UUID agentId, String status, Instant serverTime) {}

  public record PairingTokenResult(
      String pairingCode,
      String agentName,
      String serverUrl,
      Instant expiresAt,
      String iniTemplate,
      String windowsInstallerCommand) {}

  public record PairAgentResult(
      UUID agentId, String agentName, String serverUrl, String agentToken) {}

  public List<StorageDomainRepository.StorageUnitRow> storageUnits() {
    return repository.findStorageUnits();
  }

  public MovePlanResult planMove(
      UUID sourceUnitId, UUID targetUnitId, String sourcePath, String targetPath) {
    if (sourceUnitId == null) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_MOVE_REQUEST",
          "sourceUnitId must not be null",
          Map.of("sourceUnitId", "must not be null"));
    }
    if (targetUnitId == null) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_MOVE_REQUEST",
          "targetUnitId must not be null",
          Map.of("targetUnitId", "must not be null"));
    }
    validateMovePath(sourcePath, "sourcePath");
    validateMovePath(targetPath, "targetPath");
    var source =
        repository
            .findStorageUnit(sourceUnitId)
            .orElseThrow(
                () ->
                    new ApiException(
                        HttpStatus.NOT_FOUND, "UNIT_NOT_FOUND", "Source unit not found", Map.of()));
    var target =
        repository
            .findStorageUnit(targetUnitId)
            .orElseThrow(
                () ->
                    new ApiException(
                        HttpStatus.NOT_FOUND, "UNIT_NOT_FOUND", "Target unit not found", Map.of()));
    if (target.freeBytes() == null) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "TARGET_QUOTA_UNKNOWN",
          "Target free quota is unknown; cross-volume move blocked",
          Map.of("targetUnitId", "freeBytes must be known"));
    }
    String mode = "RO".equals(source.accessMode()) ? "COPY_ONLY" : "MOVE";
    UUID id = UUID.randomUUID();
    repository.recordMovePlan(id, source.id(), target.id(), sourcePath, targetPath, mode);
    return new MovePlanResult(id, mode, "PLANNED");
  }

  public List<StorageDomainRepository.DiscoveryAgentRow> agents() {
    return repository.findAgents();
  }

  public void recordAgentHeartbeat(UUID id) {
    if (repository.recordHeartbeat(id) == 0) {
      throw new ApiException(
          HttpStatus.NOT_FOUND, "AGENT_NOT_FOUND", "Discovery agent not found", Map.of());
    }
  }

  public PairingTokenResult createPairingToken(
      String agentName, String serverUrl, String createdBy) {
    String normalizedName = requireNonBlank(agentName, "agentName", "INVALID_AGENT_NAME");
    if (normalizedName.length() > 120) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_AGENT_NAME",
          "agentName must not exceed 120 characters",
          Map.of("agentName", "too long"));
    }
    String normalizedUrl = validateServerUrl(serverUrl);
    String creator = (createdBy == null || createdBy.isBlank()) ? "admin" : createdBy.trim();

    String pairingCode = generatePairingCode();
    String codeHash = sha256Hex(pairingCode);
    Instant expiresAt = Instant.now().plus(PAIRING_TOKEN_TTL);
    UUID id = UUID.randomUUID();
    repository.createPairingToken(id, codeHash, normalizedName, normalizedUrl, creator, expiresAt);

    String safeIniName = normalizedName.replace('\r', ' ').replace('\n', ' ').trim();
    String safeIniUrl = normalizedUrl.replace('\r', ' ').replace('\n', ' ').trim();
    String safePsUrl = safeIniUrl.replace("'", "''");
    String iniTemplate =
        "[agent]\n"
            + "name = "
            + safeIniName
            + "\n"
            + "server_url = "
            + safeIniUrl
            + "\n"
            + "allow_mutations = false\n"
            + "token = <PAIRING_WILL_FILL>\n";
    String windowsCommand =
        "powershell -ExecutionPolicy Bypass -Command \"irm '"
            + safePsUrl
            + "/agent/install.ps1' | iex\"";

    return new PairingTokenResult(
        pairingCode, normalizedName, normalizedUrl, expiresAt, iniTemplate, windowsCommand);
  }

  public void revokeAgent(UUID id) {
    if (repository.revokeAgent(id) == 0) {
      throw new ApiException(
          HttpStatus.NOT_FOUND, "AGENT_NOT_FOUND", "Discovery agent not found", Map.of());
    }
  }

  @Transactional
  public PairAgentResult pairAgent(
      String pairingCode, String agentName, String hostLabel, List<String> allowedRoots) {
    if (pairingCode == null || pairingCode.isBlank()) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_PAIRING_CODE",
          "Pairing code must not be blank",
          Map.of("pairingCode", "must not be blank"));
    }
    String normalizedCode = pairingCode.trim().toUpperCase(Locale.ROOT);
    String codeHash = sha256Hex(normalizedCode);

    var tokenRow =
        repository
            .findPairingTokenByHash(codeHash)
            .orElseThrow(
                () ->
                    new ApiException(
                        HttpStatus.BAD_REQUEST,
                        "INVALID_PAIRING_CODE",
                        "Pairing code is invalid",
                        Map.of("pairingCode", "invalid")));

    Instant now = Instant.now();
    if (tokenRow.redeemedAt() != null || !tokenRow.expiresAt().isAfter(now)) {
      throw new ApiException(
          HttpStatus.GONE,
          "PAIRING_CODE_EXPIRED",
          "Pairing code has expired or has already been redeemed",
          Map.of("pairingCode", "expired_or_redeemed"));
    }

    UUID agentId = UUID.randomUUID();
    if (repository.redeemPairingToken(tokenRow.id(), agentId) == 0) {
      throw new ApiException(
          HttpStatus.GONE,
          "PAIRING_CODE_EXPIRED",
          "Pairing code has expired or has already been redeemed",
          Map.of("pairingCode", "expired_or_redeemed"));
    }

    String resolvedName =
        (agentName != null && !agentName.isBlank()) ? agentName.trim() : tokenRow.agentName();
    String resolvedHost =
        (hostLabel != null && !hostLabel.isBlank()) ? hostLabel.trim() : "unknown-host";
    String rootsJson = serializeRoots(allowedRoots == null ? List.of() : allowedRoots);
    String agentToken = generateAgentToken();
    String tokenHash = sha256Hex(agentToken);

    repository.createPairedAgent(
        agentId, resolvedName, resolvedHost, tokenHash, tokenRow.serverUrl(), rootsJson);
    return new PairAgentResult(agentId, resolvedName, tokenRow.serverUrl(), agentToken);
  }

  public AgentHeartbeatResponseResult recordAgentProtocolHeartbeat(
      String agentToken, List<String> allowedRoots, Boolean allowMutations, String hostLabel) {
    if (agentToken == null || agentToken.isBlank()) {
      throw new ApiException(
          HttpStatus.UNAUTHORIZED, "INVALID_AGENT_TOKEN", "Missing X-Agent-Token header", Map.of());
    }
    String tokenHash = sha256Hex(agentToken.trim());
    var agent =
        repository
            .findActiveAgentByTokenHash(tokenHash)
            .orElseThrow(
                () ->
                    new ApiException(
                        HttpStatus.UNAUTHORIZED,
                        "INVALID_AGENT_TOKEN",
                        "Agent token is invalid or revoked",
                        Map.of()));
    String rootsJson = allowedRoots == null ? null : serializeRoots(allowedRoots);
    String resolvedHost = (hostLabel == null || hostLabel.isBlank()) ? null : hostLabel.trim();
    if (repository.recordAuthenticatedHeartbeat(agent.id(), rootsJson, allowMutations, resolvedHost)
        == 0) {
      throw new ApiException(
          HttpStatus.UNAUTHORIZED,
          "INVALID_AGENT_TOKEN",
          "Agent token is invalid or revoked",
          Map.of());
    }
    return new AgentHeartbeatResponseResult(agent.id(), "ONLINE", Instant.now());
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

  private static String validateServerUrl(String rawUrl) {
    String trimmed = requireNonBlank(rawUrl, "serverUrl", "INVALID_SERVER_URL");
    try {
      URI uri = URI.create(trimmed);
      String scheme = uri.getScheme();
      String host = uri.getHost();
      if (scheme == null
          || (!"http".equalsIgnoreCase(scheme) && !"https".equalsIgnoreCase(scheme))
          || host == null
          || host.isBlank()) {
        throw new ApiException(
            HttpStatus.BAD_REQUEST,
            "INVALID_SERVER_URL",
            "serverUrl must be a valid http or https URL",
            Map.of("serverUrl", "must use http or https scheme with host"));
      }
      if (uri.getUserInfo() != null) {
        throw new ApiException(
            HttpStatus.BAD_REQUEST,
            "INVALID_SERVER_URL",
            "serverUrl must not contain embedded credentials",
            Map.of("serverUrl", "must not contain userinfo"));
      }
      return trimmed.endsWith("/") ? trimmed.substring(0, trimmed.length() - 1) : trimmed;
    } catch (IllegalArgumentException ex) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_SERVER_URL",
          "serverUrl is not a valid URI",
          Map.of("serverUrl", "malformed URI"));
    }
  }

  private static String generatePairingCode() {
    StringBuilder sb = new StringBuilder(12);
    sb.append("MR-");
    for (int i = 0; i < 4; i++) {
      sb.append(PAIRING_ALPHABET.charAt(SECURE_RANDOM.nextInt(PAIRING_ALPHABET.length())));
    }
    sb.append('-');
    for (int i = 0; i < 4; i++) {
      sb.append(PAIRING_ALPHABET.charAt(SECURE_RANDOM.nextInt(PAIRING_ALPHABET.length())));
    }
    return sb.toString();
  }

  private static String generateAgentToken() {
    byte[] bytes = new byte[32];
    SECURE_RANDOM.nextBytes(bytes);
    return "mr_agt_" + Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
  }

  static String sha256Hex(String input) {
    try {
      MessageDigest md = MessageDigest.getInstance("SHA-256");
      byte[] digest = md.digest(input.getBytes(StandardCharsets.UTF_8));
      return HexFormat.of().formatHex(digest);
    } catch (NoSuchAlgorithmException ex) {
      throw new IllegalStateException("SHA-256 algorithm unavailable", ex);
    }
  }

  private static String serializeRoots(List<String> roots) {
    List<String> sanitized =
        roots.stream().filter(r -> r != null && !r.isBlank()).map(String::trim).distinct().toList();
    return JSON_MAPPER.writeValueAsString(sanitized);
  }

  private static void validateMovePath(String path, String field) {
    if (path == null || path.isBlank()) {
      throw invalidPath(field, "must not be blank");
    }
    if (path.indexOf('\0') >= 0) {
      throw invalidPath(field, "must not contain null bytes");
    }
    for (int i = 0; i < path.length(); i++) {
      char ch = path.charAt(i);
      if (ch == '\r' || ch == '\n' || ch < 0x20 || ch == 0x7F) {
        throw invalidPath(field, "must not contain control characters");
      }
      if (ch == ':') {
        throw invalidPath(field, "must not contain drive or ADS colons");
      }
    }
    for (String segment : PATH_SEPARATOR.split(path)) {
      if (segment.isEmpty()) {
        continue;
      }
      if ("..".equals(segment)) {
        throw invalidPath(field, "must not contain path traversal segments");
      }
      String trimmed = segment.replaceAll("[. ]+$", "");
      int dot = trimmed.indexOf('.');
      String baseName = dot >= 0 ? trimmed.substring(0, dot) : trimmed;
      if (RESERVED_WINDOWS_NAME.matcher(baseName).matches()) {
        throw invalidPath(field, "must not contain reserved Windows device names");
      }
    }
  }

  private static ApiException invalidPath(String field, String reason) {
    return new ApiException(
        HttpStatus.BAD_REQUEST,
        "INVALID_PATH",
        "Invalid path for '" + field + "': " + reason,
        Map.of(field, reason));
  }
}
