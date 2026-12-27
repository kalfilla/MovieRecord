package kalfilla.movierecord.agent;

import java.io.IOException;
import java.net.URI;
import java.nio.file.Path;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.regex.Pattern;

/** Shared state, config persistence, and safety policy for Javalin loopback UI and Swing UI. */
public final class AgentCoreService {
  private static final Pattern PATH_SEPARATOR = Pattern.compile("[\\\\/]");
  private static final int MAX_LOGS = 50;

  private final AgentConfigStore configStore;
  private final AgentBackendClient backendClient;
  private final CopyOnWriteArrayList<String> logs = new CopyOnWriteArrayList<>();

  private volatile AgentConfig config;
  private volatile Instant lastHeartbeat;
  private volatile String lastHeartbeatStatus = "NEVER";

  public AgentCoreService(AgentConfigStore configStore, AgentConfig initialConfig) {
    this(configStore, new AgentBackendClient(), initialConfig);
  }

  public AgentCoreService(
      AgentConfigStore configStore, AgentBackendClient backendClient, AgentConfig initialConfig) {
    this.configStore = configStore;
    this.backendClient = backendClient;
    this.config = initialConfig == null ? AgentConfig.defaults() : initialConfig;
    log(
        "Agent initialized (name="
            + this.config.agentName()
            + ", allow_mutations="
            + this.config.allowMutations()
            + ", paired="
            + this.config.isPaired()
            + ")");
  }

  public record AgentStatus(
      String agentId,
      String agentName,
      String hostLabel,
      String serverUrl,
      boolean paired,
      boolean hasToken,
      boolean allowMutations,
      List<String> allowedRoots,
      String lastHeartbeat,
      String lastHeartbeatStatus,
      String configPath,
      List<String> recentLogs) {}

  public record AgentConfigView(
      String agentId,
      String agentName,
      String hostLabel,
      String serverUrl,
      boolean hasToken,
      boolean paired,
      boolean allowMutations,
      int port,
      List<String> allowedRoots,
      String configPath,
      String iniPreview) {}

  public AgentConfig currentConfig() {
    return config;
  }

  public AgentStatus status() {
    AgentConfig c = config;
    return new AgentStatus(
        c.agentId(),
        c.agentName(),
        c.hostLabel(),
        c.serverUrl(),
        c.isPaired(),
        c.hasToken(),
        c.allowMutations(),
        Collections.unmodifiableList(new ArrayList<>(c.allowedRoots())),
        lastHeartbeat == null ? "" : lastHeartbeat.toString(),
        lastHeartbeatStatus,
        configStore == null ? "" : configStore.configPath().toString(),
        Collections.unmodifiableList(new ArrayList<>(logs)));
  }

  public AgentConfigView configView() {
    AgentConfig c = config;
    return new AgentConfigView(
        c.agentId(),
        c.agentName(),
        c.hostLabel(),
        c.serverUrl(),
        c.hasToken(),
        c.isPaired(),
        c.allowMutations(),
        c.port(),
        Collections.unmodifiableList(new ArrayList<>(c.allowedRoots())),
        configStore == null ? "" : configStore.configPath().toString(),
        exportIniTemplate());
  }

  public synchronized AgentConfigView updateConfig(
      String agentName, String hostLabel, String serverUrl, Integer port) {
    AgentConfig current = config;
    String nextName =
        (agentName != null && !agentName.isBlank()) ? agentName.trim() : current.agentName();
    String nextHost =
        (hostLabel != null && !hostLabel.isBlank()) ? hostLabel.trim() : current.hostLabel();
    String nextUrl = serverUrl != null ? validateOptionalServerUrl(serverUrl) : current.serverUrl();
    int nextPort = port != null && port >= 0 && port <= 65535 ? port : current.port();

    AgentConfig updated =
        new AgentConfig(
            nextName,
            nextHost,
            nextUrl,
            current.agentId(),
            current.agentToken(),
            current.allowMutations(),
            current.allowedRoots(),
            nextPort);
    persist(updated);
    this.config = updated;
    log("Configuration saved (name=" + nextName + ", server_url=" + nextUrl + ")");
    return configView();
  }

  public synchronized void setAllowMutations(boolean enabled) {
    AgentConfig current = config;
    AgentConfig updated =
        new AgentConfig(
            current.agentName(),
            current.hostLabel(),
            current.serverUrl(),
            current.agentId(),
            current.agentToken(),
            enabled,
            current.allowedRoots(),
            current.port());
    persist(updated);
    this.config = updated;
    log("Safety switch updated: allow_mutations=" + enabled);
  }

  public synchronized void addRoot(String rawPath) {
    String validated = validateRootPath(rawPath);
    AgentConfig current = config;
    List<String> roots = new ArrayList<>(current.allowedRoots());
    if (!roots.contains(validated)) {
      roots.add(validated);
      AgentConfig updated =
          new AgentConfig(
              current.agentName(),
              current.hostLabel(),
              current.serverUrl(),
              current.agentId(),
              current.agentToken(),
              current.allowMutations(),
              roots,
              current.port());
      persist(updated);
      this.config = updated;
      log("Added allowed root: " + validated);
    }
  }

  public synchronized boolean removeRoot(String rawPath) {
    if (rawPath == null || rawPath.isBlank()) {
      return false;
    }
    String target = rawPath.trim();
    AgentConfig current = config;
    List<String> roots = new ArrayList<>(current.allowedRoots());
    boolean removed = roots.remove(target);
    if (removed) {
      AgentConfig updated =
          new AgentConfig(
              current.agentName(),
              current.hostLabel(),
              current.serverUrl(),
              current.agentId(),
              current.agentToken(),
              current.allowMutations(),
              roots,
              current.port());
      persist(updated);
      this.config = updated;
      log("Removed allowed root: " + target);
    }
    return removed;
  }

  public synchronized AgentStatus pair(String pairingCode) {
    if (pairingCode == null || pairingCode.isBlank()) {
      throw new IllegalArgumentException("Pairing code must not be blank");
    }
    AgentConfig current = config;
    if (current.serverUrl().isBlank()) {
      throw new IllegalArgumentException("Server URL must be configured before pairing");
    }
    AgentBackendClient.PairResponse resp =
        backendClient.pair(
            current.serverUrl(),
            pairingCode.trim(),
            current.agentName(),
            current.hostLabel(),
            current.allowedRoots());
    AgentConfig updated =
        new AgentConfig(
            resp.agentName(),
            current.hostLabel(),
            resp.serverUrl(),
            resp.agentId(),
            resp.agentToken(),
            current.allowMutations(),
            current.allowedRoots(),
            current.port());
    persist(updated);
    this.config = updated;
    this.lastHeartbeat = Instant.now();
    this.lastHeartbeatStatus = "PAIRED";
    log("Paired with backend " + updated.serverUrl() + " (agentId=" + updated.agentId() + ")");
    return status();
  }

  public AgentStatus sendHeartbeat() {
    AgentConfig current = config;
    if (!current.isPaired()) {
      this.lastHeartbeatStatus = "NOT_PAIRED";
      log("Heartbeat skipped: agent is not paired with a backend yet");
      return status();
    }
    try {
      AgentBackendClient.HeartbeatResponse resp =
          backendClient.sendHeartbeat(
              current.serverUrl(),
              current.agentToken(),
              current.allowedRoots(),
              current.allowMutations(),
              current.hostLabel());
      this.lastHeartbeat = Instant.now();
      this.lastHeartbeatStatus = resp.status();
      log("Outbound heartbeat sent to " + current.serverUrl() + " [" + resp.status() + "]");
    } catch (AgentBackendClient.AgentClientException ex) {
      this.lastHeartbeatStatus = "ERROR";
      log("Outbound heartbeat failed: " + redact(ex.getMessage()));
      throw ex;
    }
    return status();
  }

  public void recordHeartbeat() {
    try {
      sendHeartbeat();
    } catch (AgentBackendClient.AgentClientException ignored) {
      // Error already logged in sendHeartbeat
    }
  }

  public List<String> recentLogs() {
    return Collections.unmodifiableList(new ArrayList<>(logs));
  }

  public String exportIniTemplate() {
    return AgentConfigStore.serializeIni(config, true);
  }

  private void persist(AgentConfig nextConfig) {
    if (configStore == null) {
      return;
    }
    try {
      configStore.save(nextConfig);
    } catch (IOException ex) {
      log("Failed to persist agent.ini: " + ex.getMessage());
      throw new IllegalStateException("Failed to persist agent configuration", ex);
    }
  }

  private void log(String message) {
    logs.add(0, "[" + Instant.now() + "] " + redact(message));
    while (logs.size() > MAX_LOGS) {
      logs.remove(logs.size() - 1);
    }
  }

  private String redact(String message) {
    if (message == null) {
      return "";
    }
    String token = config == null ? "" : config.agentToken();
    if (token != null && !token.isBlank()) {
      return message.replace(token, "[REDACTED]");
    }
    return message;
  }

  private static String validateOptionalServerUrl(String rawUrl) {
    String trimmed = rawUrl.trim();
    if (trimmed.isEmpty()) {
      return "";
    }
    try {
      URI uri = URI.create(trimmed);
      String scheme = uri.getScheme();
      String host = uri.getHost();
      if (scheme == null
          || (!"http".equalsIgnoreCase(scheme) && !"https".equalsIgnoreCase(scheme))
          || host == null
          || host.isBlank()) {
        throw new IllegalArgumentException("serverUrl must be a valid http or https URL");
      }
      if (uri.getUserInfo() != null) {
        throw new IllegalArgumentException("serverUrl must not contain embedded credentials");
      }
      while (trimmed.endsWith("/")) {
        trimmed = trimmed.substring(0, trimmed.length() - 1);
      }
      return trimmed;
    } catch (IllegalArgumentException ex) {
      throw new IllegalArgumentException("Invalid serverUrl: " + ex.getMessage(), ex);
    }
  }

  static String validateRootPath(String rawPath) {
    if (rawPath == null || rawPath.isBlank()) {
      throw new IllegalArgumentException("Allowed root path must not be blank");
    }
    String trimmed = rawPath.trim();
    if (trimmed.indexOf('\0') >= 0) {
      throw new IllegalArgumentException("Allowed root path must not contain null bytes");
    }
    for (int i = 0; i < trimmed.length(); i++) {
      char ch = trimmed.charAt(i);
      if (ch < 0x20 || ch == 0x7F) {
        throw new IllegalArgumentException("Allowed root path must not contain control characters");
      }
    }
    for (String segment : PATH_SEPARATOR.split(trimmed)) {
      if ("..".equals(segment)) {
        throw new IllegalArgumentException("Allowed root path must not contain '..' traversal");
      }
    }
    return trimmed;
  }

  /**
   * Resolves a candidate relative path inside an allowed root and verifies via {@code toRealPath}
   * that symlinks or junctions cannot escape the root boundary.
   */
  public static Path resolveContainedPath(Path allowedRoot, String relativePath)
      throws IOException {
    if (allowedRoot == null) {
      throw new IllegalArgumentException("Allowed root must not be null");
    }
    if (relativePath == null || relativePath.isBlank()) {
      throw new IllegalArgumentException("Relative path must not be blank");
    }
    String trimmed = relativePath.trim();
    if (trimmed.indexOf('\0') >= 0) {
      throw new IllegalArgumentException("Path must not contain null bytes");
    }
    Path candidateRel = Path.of(trimmed);
    if (candidateRel.isAbsolute()) {
      throw new IllegalArgumentException("Path must be relative to the allowed root");
    }
    Path realRoot = allowedRoot.toRealPath();
    Path resolved = realRoot.resolve(candidateRel).normalize();
    if (!resolved.startsWith(realRoot)) {
      throw new IllegalArgumentException("Path escapes allowed root");
    }
    Path realTarget = resolved.toRealPath();
    if (!realTarget.startsWith(realRoot)) {
      throw new IllegalArgumentException("Symlink target escapes allowed root");
    }
    return realTarget;
  }
}
