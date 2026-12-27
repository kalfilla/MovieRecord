package kalfilla.movierecord.agent;

import com.formdev.flatlaf.FlatDarkLaf;
import java.awt.GraphicsEnvironment;
import java.awt.HeadlessException;
import java.nio.file.Path;
import java.util.LinkedHashMap;
import java.util.Map;
import javax.swing.JFrame;
import javax.swing.SwingUtilities;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Entrypoint for the dual-UI Local Discovery Agent (Javalin loopback + Swing/FlatLaf desktop).
 * Supported flags: --config, --server-url, --agent-name, --host-label, --token, --port, --headless.
 */
public final class AgentApplication {
  private static final Logger log = LoggerFactory.getLogger(AgentApplication.class);

  public static void main(String[] args) {
    Map<String, String> cli = parseArgs(args);
    boolean headless = "true".equalsIgnoreCase(cli.get("headless"));
    if (headless) {
      System.setProperty("java.awt.headless", "true");
    } else {
      headless = GraphicsEnvironment.isHeadless();
    }

    Map<String, String> env = System.getenv();
    Path configPath = AgentConfigStore.resolveConfigPath(cli.get("config"), env);
    AgentConfigStore configStore = new AgentConfigStore(configPath);
    AgentConfig initialConfig = configStore.load(env, cli);

    AgentCoreService core = new AgentCoreService(configStore, initialConfig);
    AgentWebServer web = new AgentWebServer(core);
    int port = initialConfig.port();
    try {
      port = web.start(port);
    } catch (Throwable e) {
      log.error("Unable to start agent on port {}", port, e);
      try {
        web = new AgentWebServer(core);
        port = web.start(0);
      } catch (Throwable e1) {
        log.error("Unable to start agent on ephemeral port", e1);
        System.exit(1);
      }
    }

    System.out.println(
        "MovieRecord Local Discovery Agent listening on http://127.0.0.1:"
            + port
            + " (config: "
            + configPath
            + ")");

    if (!headless) {
      try {
        FlatDarkLaf.setup();
        SwingUtilities.invokeLater(
            () -> {
              JFrame frame = new JFrame("MovieRecord · Local Discovery Agent");
              frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
              frame.setContentPane(new AgentMainPanel(core));
              frame.setSize(960, 600);
              frame.setLocationRelativeTo(null);
              frame.setVisible(true);
            });
      } catch (UnsatisfiedLinkError | HeadlessException ex) {
        log.warn(
            "Swing desktop UI unavailable (missing X11/display libraries); running headless on"
                + " http://127.0.0.1:{}. Pass --headless to suppress this warning.",
            port,
            ex);
      }
    }
  }

  static Map<String, String> parseArgs(String[] args) {
    Map<String, String> out = new LinkedHashMap<>();
    if (args == null) {
      return out;
    }
    for (int i = 0; i < args.length; i++) {
      String arg = args[i];
      if (arg == null || !arg.startsWith("--")) {
        continue;
      }
      if ("--headless".equals(arg)) {
        out.put("headless", "true");
        continue;
      }
      int eq = arg.indexOf('=');
      String key;
      String value;
      if (eq > 2) {
        key = arg.substring(2, eq);
        value = arg.substring(eq + 1);
      } else if (i + 1 < args.length) {
        key = arg.substring(2);
        value = args[++i];
      } else {
        continue;
      }
      switch (key) {
        case "config" -> out.put("config", value);
        case "server-url" -> out.put("serverUrl", value);
        case "agent-name" -> out.put("agentName", value);
        case "host-label" -> out.put("hostLabel", value);
        case "token" -> out.put("agentToken", value);
        case "port" -> out.put("port", value);
        default -> {
          // Ignore unknown flags
        }
      }
    }
    return out;
  }
}
