package kalfilla.movierecord.agent;

import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.nio.file.AtomicMoveNotSupportedException;
import java.nio.file.FileSystems;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.nio.file.attribute.PosixFilePermission;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.EnumSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Properties;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Loads and persists {@code agent.ini} with strict precedence: CLI flags &gt; environment variables
 * (MR_AGENT_*) &gt; user agent.ini &gt; bundled defaults (movierecord-agent-defaults.properties)
 * &gt; hardcoded defaults.
 */
public final class AgentConfigStore {
  public static final String BUNDLED_DEFAULTS_RESOURCE = "movierecord-agent-defaults.properties";
  private static final Logger log = LoggerFactory.getLogger(AgentConfigStore.class);
  private static final Set<PosixFilePermission> OWNER_ONLY_FILE =
      EnumSet.of(PosixFilePermission.OWNER_READ, PosixFilePermission.OWNER_WRITE);

  private final Path configPath;

  public AgentConfigStore(Path configPath) {
    this.configPath = configPath.toAbsolutePath().normalize();
  }

  public Path configPath() {
    return configPath;
  }

  public static Path resolveConfigPath(String cliConfigPath, Map<String, String> env) {
    if (cliConfigPath != null && !cliConfigPath.isBlank()) {
      return Path.of(cliConfigPath.trim()).toAbsolutePath().normalize();
    }
    String envPath = env.get("MR_AGENT_CONFIG");
    if (envPath != null && !envPath.isBlank()) {
      return Path.of(envPath.trim()).toAbsolutePath().normalize();
    }
    String os = System.getProperty("os.name", "").toLowerCase(Locale.ROOT);
    if (os.contains("win")) {
      String appData = env.get("APPDATA");
      if (appData != null && !appData.isBlank()) {
        return Path.of(appData, "MovieRecordAgent", "agent.ini").toAbsolutePath().normalize();
      }
      return Path.of(
              System.getProperty("user.home", "."),
              "AppData",
              "Roaming",
              "MovieRecordAgent",
              "agent.ini")
          .toAbsolutePath()
          .normalize();
    }
    String xdg = env.get("XDG_CONFIG_HOME");
    if (xdg != null && !xdg.isBlank()) {
      return Path.of(xdg, "movierecord-agent", "agent.ini").toAbsolutePath().normalize();
    }
    return Path.of(
            System.getProperty("user.home", "."), ".config", "movierecord-agent", "agent.ini")
        .toAbsolutePath()
        .normalize();
  }

  public AgentConfig load(Map<String, String> env, Map<String, String> cliOverrides) {
    return load(env, cliOverrides, readBundledDefaults());
  }

  AgentConfig load(
      Map<String, String> env,
      Map<String, String> cliOverrides,
      Map<String, String> bundledDefaults) {
    AgentConfig base = AgentConfig.defaults();
    Map<String, String> bundled = bundledDefaults == null ? Map.of() : bundledDefaults;
    Map<String, String> iniValues = readIniFile();
    List<String> iniRoots = parseRoots(iniValues.get("allowed_roots"));

    String agentName =
        firstNonBlank(
            cliOverrides.get("agentName"),
            env.get("MR_AGENT_NAME"),
            iniValues.get("name"),
            bundled.get("name"),
            base.agentName());
    String hostLabel =
        firstNonBlank(
            cliOverrides.get("hostLabel"),
            env.get("MR_AGENT_HOST_LABEL"),
            iniValues.get("host_label"),
            bundled.get("host_label"),
            base.hostLabel());
    String serverUrl =
        firstNonBlank(
            cliOverrides.get("serverUrl"),
            env.get("MR_AGENT_SERVER_URL"),
            iniValues.get("server_url"),
            bundled.get("server_url"),
            base.serverUrl());
    String agentId =
        firstNonBlank(
            cliOverrides.get("agentId"),
            env.get("MR_AGENT_ID"),
            iniValues.get("agent_id"),
            base.agentId());
    String agentToken =
        firstNonBlank(
            cliOverrides.get("agentToken"),
            env.get("MR_AGENT_TOKEN"),
            iniValues.get("token"),
            base.agentToken());

    boolean allowMutations = base.allowMutations();
    if (iniValues.containsKey("allow_mutations")) {
      allowMutations = Boolean.parseBoolean(iniValues.get("allow_mutations").trim());
    }
    if (env.get("MR_AGENT_ALLOW_MUTATIONS") != null
        && !env.get("MR_AGENT_ALLOW_MUTATIONS").isBlank()) {
      allowMutations = Boolean.parseBoolean(env.get("MR_AGENT_ALLOW_MUTATIONS").trim());
    }
    if (cliOverrides.get("allowMutations") != null
        && !cliOverrides.get("allowMutations").isBlank()) {
      allowMutations = Boolean.parseBoolean(cliOverrides.get("allowMutations").trim());
    }

    List<String> roots = iniRoots;
    if (env.get("MR_AGENT_ALLOWED_ROOTS") != null) {
      roots = parseRoots(env.get("MR_AGENT_ALLOWED_ROOTS"));
    }

    int port = base.port();
    port = parsePort(bundled.get("port"), port);
    port = parsePort(iniValues.get("port"), port);
    port = parsePort(env.get("MR_AGENT_PORT"), port);
    port = parsePort(cliOverrides.get("port"), port);

    return new AgentConfig(
        agentName, hostLabel, serverUrl, agentId, agentToken, allowMutations, roots, port);
  }

  private static Map<String, String> readBundledDefaults() {
    Map<String, String> out = new LinkedHashMap<>();
    try (InputStream in =
        AgentConfigStore.class.getClassLoader().getResourceAsStream(BUNDLED_DEFAULTS_RESOURCE)) {
      if (in == null) {
        return out;
      }
      Properties props = new Properties();
      try (InputStreamReader reader = new InputStreamReader(in, StandardCharsets.UTF_8)) {
        props.load(reader);
      }
      for (String key : List.of("name", "host_label", "server_url", "port")) {
        String value = props.getProperty(key);
        if (value != null && !value.isBlank()) {
          out.put(key, value.trim());
        }
      }
    } catch (IOException ex) {
      log.warn(
          "Unable to read bundled defaults {}: {}", BUNDLED_DEFAULTS_RESOURCE, ex.getMessage());
    }
    return out;
  }

  public void save(AgentConfig config) throws IOException {
    Path parent = configPath.getParent();
    if (parent != null) {
      Files.createDirectories(parent);
    }
    String content = serializeIni(config, false);
    Path tmp = configPath.resolveSibling(configPath.getFileName().toString() + ".tmp");
    Files.writeString(tmp, content, StandardCharsets.UTF_8);
    applyOwnerOnlyPermissions(tmp);
    try {
      Files.move(
          tmp, configPath, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
    } catch (AtomicMoveNotSupportedException ex) {
      Files.move(tmp, configPath, StandardCopyOption.REPLACE_EXISTING);
    }
    applyOwnerOnlyPermissions(configPath);
  }

  public static String serializeIni(AgentConfig config, boolean sanitizeToken) {
    StringBuilder sb = new StringBuilder();
    sb.append("# MovieRecord Local Discovery Agent configuration\n");
    sb.append("[agent]\n");
    sb.append("name = ").append(cleanIniValue(config.agentName())).append('\n');
    sb.append("host_label = ").append(cleanIniValue(config.hostLabel())).append('\n');
    sb.append("server_url = ").append(cleanIniValue(config.serverUrl())).append('\n');
    sb.append("agent_id = ").append(cleanIniValue(config.agentId())).append('\n');
    sb.append("allow_mutations = ").append(config.allowMutations()).append('\n');
    sb.append("port = ").append(config.port()).append('\n');
    if (sanitizeToken) {
      sb.append("token = ")
          .append(config.hasToken() ? "<REDACTED>" : "<PASTE_REVOCABLE_TOKEN>")
          .append('\n');
    } else {
      sb.append("token = ").append(cleanIniValue(config.agentToken())).append('\n');
    }
    sb.append('\n');
    sb.append("[roots]\n");
    if (!config.allowedRoots().isEmpty()) {
      sb.append("allowed_roots = ");
      sb.append(
          String.join(
              ",", config.allowedRoots().stream().map(AgentConfigStore::cleanIniValue).toList()));
      sb.append('\n');
    }
    return sb.toString();
  }

  private Map<String, String> readIniFile() {
    Map<String, String> values = new LinkedHashMap<>();
    if (!Files.exists(configPath)) {
      return values;
    }
    try {
      List<String> lines = Files.readAllLines(configPath, StandardCharsets.UTF_8);
      for (String rawLine : lines) {
        String line = rawLine.trim();
        if (line.isEmpty()
            || line.startsWith("#")
            || line.startsWith(";")
            || line.startsWith("[")) {
          continue;
        }
        int eq = line.indexOf('=');
        if (eq <= 0) {
          continue;
        }
        String key = line.substring(0, eq).trim().toLowerCase(Locale.ROOT);
        String val = line.substring(eq + 1).trim();
        values.put(key, val);
      }
    } catch (IOException ex) {
      log.warn("Unable to read agent config from {}: {}", configPath, ex.getMessage());
    }
    return values;
  }

  private static List<String> parseRoots(String raw) {
    if (raw == null || raw.isBlank()) {
      return List.of();
    }
    List<String> out = new ArrayList<>();
    for (String part : Arrays.asList(raw.split(","))) {
      String trimmed = part.trim();
      if (!trimmed.isEmpty() && !out.contains(trimmed)) {
        out.add(trimmed);
      }
    }
    return List.copyOf(out);
  }

  private static int parsePort(String raw, int fallback) {
    if (raw == null || raw.isBlank()) {
      return fallback;
    }
    try {
      int parsed = Integer.parseInt(raw.trim());
      return (parsed >= 0 && parsed <= 65535) ? parsed : fallback;
    } catch (NumberFormatException ex) {
      return fallback;
    }
  }

  private static String firstNonBlank(String... candidates) {
    for (String candidate : candidates) {
      if (candidate != null && !candidate.isBlank()) {
        return candidate.trim();
      }
    }
    return "";
  }

  private static String cleanIniValue(String value) {
    if (value == null) {
      return "";
    }
    return value.replace("\r", "").replace("\n", "");
  }

  private static void applyOwnerOnlyPermissions(Path path) {
    if (!FileSystems.getDefault().supportedFileAttributeViews().contains("posix")) {
      return;
    }
    try {
      Files.setPosixFilePermissions(path, OWNER_ONLY_FILE);
    } catch (IOException | UnsupportedOperationException ex) {
      log.warn("Could not set POSIX 0600 permissions on {}: {}", path, ex.getMessage());
    }
  }
}
