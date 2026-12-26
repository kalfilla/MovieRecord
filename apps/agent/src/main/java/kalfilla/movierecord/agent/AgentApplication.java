package kalfilla.movierecord.agent;

import com.formdev.flatlaf.FlatDarkLaf;
import java.awt.GraphicsEnvironment;
import javax.swing.JFrame;
import javax.swing.SwingUtilities;

/** Entrypoint for the dual-UI Local Discovery Agent (Javalin loopback + Swing/FlatLaf desktop). */
public final class AgentApplication {
  public static void main(String[] args) {
    boolean headless = GraphicsEnvironment.isHeadless();
    for (String arg : args) {
      if ("--headless".equals(arg)) {
        headless = true;
      }
    }

    AgentCoreService core =
        new AgentCoreService("kals-win-agent-01", "KALSERVER-LOCAL", "http://localhost:4200");
    AgentWebServer web = new AgentWebServer(core);
    int port = web.start(4820);
    System.out.println("MovieRecord Local Discovery Agent listening on http://127.0.0.1:" + port);

    if (!headless) {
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
    }
  }
}
