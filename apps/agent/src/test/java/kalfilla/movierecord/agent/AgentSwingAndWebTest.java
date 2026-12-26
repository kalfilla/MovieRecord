package kalfilla.movierecord.agent;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.formdev.flatlaf.FlatDarkLaf;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.file.Files;
import java.nio.file.Path;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.Test;

class AgentSwingAndWebTest {
  @Test
  void rendersSwingPanelOffscreenAndStartsJavalinLoopback()
      throws IOException, InterruptedException {
    System.setProperty("java.awt.headless", "true");
    FlatDarkLaf.setup();

    AgentCoreService core =
        new AgentCoreService("kals-win-agent-01", "KALSERVER-DEV", "http://localhost:4200");
    assertFalse(core.status().allowMutations());

    // Render Swing desktop panel offscreen for automated visual evidence
    AgentMainPanel panel = new AgentMainPanel(core);
    panel.setSize(960, 600);
    panel.doLayout();
    BufferedImage image = new BufferedImage(960, 600, BufferedImage.TYPE_INT_ARGB);
    Graphics2D g = image.createGraphics();
    panel.printAll(g);
    g.dispose();

    Path out = Path.of("../../evidences/screenshots/v1/agent-swing.png").toAbsolutePath().normalize();
    Files.createDirectories(out.getParent());
    ImageIO.write(image, "png", out.toFile());
    assertTrue(Files.size(out) > 1024);

    // Start Javalin on ephemeral loopback port and verify HTML + JSON API
    AgentWebServer web = new AgentWebServer(core);
    int port = web.start(0);
    try {
      HttpClient client = HttpClient.newHttpClient();
      HttpResponse<String> html =
          client.send(
              HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/")).GET().build(),
              HttpResponse.BodyHandlers.ofString());
      assertEquals(200, html.statusCode());
      assertTrue(html.body().contains("Local Discovery Agent"));

      HttpResponse<String> status =
          client.send(
              HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/status"))
                  .GET()
                  .build(),
              HttpResponse.BodyHandlers.ofString());
      assertEquals(200, status.statusCode());
      assertTrue(status.body().contains("\"allowMutations\":false"));
    } finally {
      web.stop();
    }
  }
}
