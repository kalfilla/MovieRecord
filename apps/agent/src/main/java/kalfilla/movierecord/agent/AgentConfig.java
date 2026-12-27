package kalfilla.movierecord.agent;

import java.net.InetAddress;
import java.net.UnknownHostException;
import java.util.List;

/** Immutable configuration snapshot for the Local Discovery Agent. */
public record AgentConfig(
    String agentName,
    String hostLabel,
    String serverUrl,
    String agentId,
    String agentToken,
    boolean allowMutations,
    List<String> allowedRoots,
    int port) {
  public static final int DEFAULT_PORT = 4820;

  public AgentConfig {
    agentName = (agentName == null || agentName.isBlank()) ? "movierecord-agent" : agentName.trim();
    hostLabel = (hostLabel == null || hostLabel.isBlank()) ? detectHostLabel() : hostLabel.trim();
    serverUrl = serverUrl == null ? "" : stripTrailingSlash(serverUrl.trim());
    agentId = agentId == null ? "" : agentId.trim();
    agentToken = agentToken == null ? "" : agentToken.trim();
    allowedRoots = allowedRoots == null ? List.of() : List.copyOf(allowedRoots);
    if (port < 0 || port > 65535) {
      port = DEFAULT_PORT;
    }
  }

  public static AgentConfig defaults() {
    return new AgentConfig(
        "movierecord-agent", detectHostLabel(), "", "", "", false, List.of(), DEFAULT_PORT);
  }

  public boolean hasToken() {
    return !agentToken.isBlank();
  }

  public boolean isPaired() {
    return !agentId.isBlank() && hasToken() && !serverUrl.isBlank();
  }

  private static String stripTrailingSlash(String url) {
    while (url.endsWith("/")) {
      url = url.substring(0, url.length() - 1);
    }
    return url;
  }

  private static String detectHostLabel() {
    try {
      String host = InetAddress.getLocalHost().getHostName();
      if (host != null && !host.isBlank()) {
        return host.trim();
      }
    } catch (UnknownHostException ignored) {
      // Fall through to default label
    }
    return "local-host";
  }
}
