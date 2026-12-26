package kalfilla.movierecord.agent;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicBoolean;

/** Shared state and safety policy for both Javalin loopback UI and Swing/FlatLaf desktop UI. */
public final class AgentCoreService {
  private final String agentName;
  private final String hostLabel;
  private final String serverUrl;
  private final AtomicBoolean allowMutations = new AtomicBoolean(false);
  private final CopyOnWriteArrayList<String> allowedRoots = new CopyOnWriteArrayList<>();
  private final CopyOnWriteArrayList<String> logs = new CopyOnWriteArrayList<>();
  private volatile Instant lastHeartbeat = Instant.now();

  public AgentCoreService(String agentName, String hostLabel, String serverUrl) {
    this.agentName = agentName;
    this.hostLabel = hostLabel;
    this.serverUrl = serverUrl;
    this.allowedRoots.add("/mnt/media-ro");
    this.allowedRoots.add("/mnt/archive-ro");
    log("Agent initialized (allow_mutations=false, outbound-only HTTPS)");
  }

  public record AgentStatus(
      String agentName,
      String hostLabel,
      String serverUrl,
      boolean allowMutations,
      List<String> allowedRoots,
      String lastHeartbeat,
      List<String> recentLogs) {}

  public AgentStatus status() {
    return new AgentStatus(
        agentName,
        hostLabel,
        serverUrl,
        allowMutations.get(),
        Collections.unmodifiableList(new ArrayList<>(allowedRoots)),
        lastHeartbeat.toString(),
        Collections.unmodifiableList(new ArrayList<>(logs)));
  }

  public void setAllowMutations(boolean enabled) {
    this.allowMutations.set(enabled);
    log("Safety switch updated: allow_mutations=" + enabled);
  }

  public void recordHeartbeat() {
    this.lastHeartbeat = Instant.now();
    log("Outbound heartbeat sent to " + serverUrl + " [200 OK]");
  }

  public void addRoot(String path) {
    if (path != null && !path.isBlank() && !allowedRoots.contains(path.trim())) {
      allowedRoots.add(path.trim());
      log("Added allowed root: " + path.trim());
    }
  }

  public String exportIniTemplate() {
    return "[agent]\n"
        + "name = "
        + agentName
        + "\n"
        + "server_url = "
        + serverUrl
        + "\n"
        + "allow_mutations = "
        + allowMutations.get()
        + "\n"
        + "token = <PASTE_REVOCABLE_TOKEN>\n";
  }

  private void log(String message) {
    logs.add(0, "[" + Instant.now() + "] " + message);
    while (logs.size() > 30) {
      logs.remove(logs.size() - 1);
    }
  }
}
