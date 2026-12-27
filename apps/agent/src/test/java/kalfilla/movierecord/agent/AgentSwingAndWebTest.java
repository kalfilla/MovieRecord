package kalfilla.movierecord.agent;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.formdev.flatlaf.FlatDarkLaf;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.Socket;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;

class AgentSwingAndWebTest {
  @TempDir Path tempDir;

  @Test
  void configStorePersistsIniAndRespectsPrecedence() throws IOException {
    Path iniPath = tempDir.resolve("agent.ini");
    AgentConfigStore store = new AgentConfigStore(iniPath);

    AgentConfig saved =
        new AgentConfig(
            "ini-agent",
            "INI-HOST",
            "https://ini.example.local",
            "agent-uuid-1",
            "secret-token-xyz",
            false,
            List.of("/media/a", "/media/b"),
            4821);
    store.save(saved);
    assertTrue(Files.exists(iniPath));

    // Reload from ini only
    AgentConfig fromIni = store.load(Map.of(), Map.of());
    assertEquals("ini-agent", fromIni.agentName());
    assertEquals("https://ini.example.local", fromIni.serverUrl());
    assertEquals("secret-token-xyz", fromIni.agentToken());
    assertEquals(List.of("/media/a", "/media/b"), fromIni.allowedRoots());
    assertEquals(4821, fromIni.port());

    // Env overrides ini
    AgentConfig fromEnv =
        store.load(
            Map.of(
                "MR_AGENT_NAME", "env-agent",
                "MR_AGENT_SERVER_URL", "https://env.example.local",
                "MR_AGENT_PORT", "4822"),
            Map.of());
    assertEquals("env-agent", fromEnv.agentName());
    assertEquals("https://env.example.local", fromEnv.serverUrl());
    assertEquals(4822, fromEnv.port());

    // CLI overrides env and ini
    AgentConfig fromCli =
        store.load(
            Map.of("MR_AGENT_NAME", "env-agent"),
            Map.of("agentName", "cli-agent", "serverUrl", "https://cli.example.local"));
    assertEquals("cli-agent", fromCli.agentName());
    assertEquals("https://cli.example.local", fromCli.serverUrl());

    // Exported/sanitized INI never leaks plaintext token
    String sanitized = AgentConfigStore.serializeIni(saved, true);
    assertFalse(sanitized.contains("secret-token-xyz"));
    assertTrue(sanitized.contains("<REDACTED>"));
  }

  @Test
  void configStoreUsesBundledDefaultsUntilUserSavesIni() throws IOException {
    Path iniPath = tempDir.resolve("fresh-agent.ini");
    AgentConfigStore store = new AgentConfigStore(iniPath);
    Map<String, String> bundled =
        Map.of(
            "name", "baked-agent",
            "server_url", "https://baked.example.local:4200",
            "port", "4825");

    AgentConfig fromBundled = store.load(Map.of(), Map.of(), bundled);
    assertEquals("baked-agent", fromBundled.agentName());
    assertEquals("https://baked.example.local:4200", fromBundled.serverUrl());
    assertEquals(4825, fromBundled.port());

    AgentCoreService core = new AgentCoreService(store, fromBundled);
    core.updateConfig(null, null, "https://updated.example.local:8443", null);

    AgentConfig afterUserSave = store.load(Map.of(), Map.of(), bundled);
    assertEquals("https://updated.example.local:8443", afterUserSave.serverUrl());
    assertEquals("baked-agent", afterUserSave.agentName());
  }

  @Test
  void rendersSwingPanelOffscreenAndExercisesFullWebSpaAndApi()
      throws IOException, InterruptedException {
    System.setProperty("java.awt.headless", "true");
    FlatDarkLaf.setup();

    Path iniPath = tempDir.resolve("web-agent.ini");
    AgentConfigStore store = new AgentConfigStore(iniPath);
    AgentConfig initial =
        new AgentConfig(
            "synth-agent",
            "SYNTH-HOST",
            "http://localhost:4200",
            "",
            "mr_agt_never_expose_this",
            false,
            List.of("/synth/media"),
            0);
    store.save(initial);
    AgentCoreService core = new AgentCoreService(store, initial);
    assertFalse(core.status().allowMutations());

    // Render Swing desktop panel offscreen for automated visual evidence
    AgentMainPanel panel = new AgentMainPanel(core);
    panel.setSize(960, 600);
    panel.doLayout();
    BufferedImage image = new BufferedImage(960, 600, BufferedImage.TYPE_INT_ARGB);
    Graphics2D g = image.createGraphics();
    panel.printAll(g);
    g.dispose();

    Path out =
        Path.of("../../evidences/screenshots/v1/agent-swing.png").toAbsolutePath().normalize();
    Files.createDirectories(out.getParent());
    ImageIO.write(image, "png", out.toFile());
    assertTrue(Files.size(out) > 1024);

    // Start Javalin on ephemeral loopback port and verify embedded SPA + JSON API
    AgentWebServer web = new AgentWebServer(core);
    int port = web.start(0);
    try {
      HttpClient client = HttpClient.newHttpClient();
      String base = "http://127.0.0.1:" + port;

      // Embedded SPA assets
      HttpResponse<String> html =
          client.send(
              HttpRequest.newBuilder(URI.create(base + "/")).GET().build(),
              HttpResponse.BodyHandlers.ofString());
      assertEquals(200, html.statusCode());
      assertTrue(html.body().contains("Local Discovery Agent"));
      assertTrue(html.body().contains("/app.js"));
      assertFalse(html.body().contains("https://cdn."));

      HttpResponse<String> css =
          client.send(
              HttpRequest.newBuilder(URI.create(base + "/app.css")).GET().build(),
              HttpResponse.BodyHandlers.ofString());
      assertEquals(200, css.statusCode());

      HttpResponse<String> js =
          client.send(
              HttpRequest.newBuilder(URI.create(base + "/app.js")).GET().build(),
              HttpResponse.BodyHandlers.ofString());
      assertEquals(200, js.statusCode());
      assertFalse(js.body().contains("innerHTML"));

      // Status & config never leak plaintext token
      HttpResponse<String> status =
          client.send(
              HttpRequest.newBuilder(URI.create(base + "/api/status")).GET().build(),
              HttpResponse.BodyHandlers.ofString());
      assertEquals(200, status.statusCode());
      assertTrue(status.body().contains("\"allowMutations\":false"));
      assertFalse(status.body().contains("mr_agt_never_expose_this"));

      HttpResponse<String> cfg =
          client.send(
              HttpRequest.newBuilder(URI.create(base + "/api/config")).GET().build(),
              HttpResponse.BodyHandlers.ofString());
      assertEquals(200, cfg.statusCode());
      assertTrue(cfg.body().contains("\"hasToken\":true"));
      assertTrue(cfg.body().contains("\"iniPreview\""));
      assertFalse(cfg.body().contains("mr_agt_never_expose_this"));

      // Sanitized .ini download
      HttpResponse<String> exportResp =
          client.send(
              HttpRequest.newBuilder(URI.create(base + "/api/config/export")).GET().build(),
              HttpResponse.BodyHandlers.ofString());
      assertEquals(200, exportResp.statusCode());
      assertTrue(
          exportResp
              .headers()
              .firstValue("Content-Disposition")
              .orElse("")
              .contains("movierecord-agent.ini"));
      assertFalse(exportResp.body().contains("mr_agt_never_expose_this"));

      // PUT /api/config persists to .ini
      HttpResponse<String> updateCfg =
          client.send(
              HttpRequest.newBuilder(URI.create(base + "/api/config"))
                  .header("Origin", base)
                  .header("Content-Type", "application/json")
                  .PUT(
                      HttpRequest.BodyPublishers.ofString(
                          "{\"agentName\":\"updated-agent\",\"serverUrl\":\"https://media.example.local\"}"))
                  .build(),
              HttpResponse.BodyHandlers.ofString());
      assertEquals(200, updateCfg.statusCode());
      assertTrue(updateCfg.body().contains("updated-agent"));
      assertEquals("updated-agent", store.load(Map.of(), Map.of()).agentName());

      // POST /api/roots rejects traversal and persists valid root
      HttpResponse<String> badRoot =
          client.send(
              HttpRequest.newBuilder(URI.create(base + "/api/roots"))
                  .header("Origin", base)
                  .header("Content-Type", "application/json")
                  .POST(HttpRequest.BodyPublishers.ofString("{\"path\":\"/media/../secret\"}"))
                  .build(),
              HttpResponse.BodyHandlers.ofString());
      assertEquals(400, badRoot.statusCode());

      HttpResponse<String> addRoot =
          client.send(
              HttpRequest.newBuilder(URI.create(base + "/api/roots"))
                  .header("Origin", base)
                  .header("Content-Type", "application/json")
                  .POST(HttpRequest.BodyPublishers.ofString("{\"path\":\"/synth/anime\"}"))
                  .build(),
              HttpResponse.BodyHandlers.ofString());
      assertEquals(200, addRoot.statusCode());
      assertTrue(store.load(Map.of(), Map.of()).allowedRoots().contains("/synth/anime"));

      // DELETE /api/roots removes root and persists
      HttpResponse<String> delRoot =
          client.send(
              HttpRequest.newBuilder(URI.create(base + "/api/roots"))
                  .header("Origin", base)
                  .header("Content-Type", "application/json")
                  .method(
                      "DELETE", HttpRequest.BodyPublishers.ofString("{\"path\":\"/synth/anime\"}"))
                  .build(),
              HttpResponse.BodyHandlers.ofString());
      assertEquals(200, delRoot.statusCode());
      assertFalse(store.load(Map.of(), Map.of()).allowedRoots().contains("/synth/anime"));

      // GET /api/logs
      HttpResponse<String> logsResp =
          client.send(
              HttpRequest.newBuilder(URI.create(base + "/api/logs")).GET().build(),
              HttpResponse.BodyHandlers.ofString());
      assertEquals(200, logsResp.statusCode());
      assertTrue(logsResp.body().contains("\"logs\""));

      // Reject mutating endpoints with non-loopback Origin header (CSRF protection)
      for (String path :
          new String[] {"/api/heartbeat", "/api/safety", "/api/roots", "/api/pair"}) {
        HttpResponse<String> evilOrigin =
            client.send(
                HttpRequest.newBuilder(URI.create(base + path))
                    .header("Origin", "http://evil.example.com")
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString("{\"allowMutations\":true}"))
                    .build(),
                HttpResponse.BodyHandlers.ofString());
        assertEquals(403, evilOrigin.statusCode());
      }

      HttpResponse<String> evilPutOrigin =
          client.send(
              HttpRequest.newBuilder(URI.create(base + "/api/config"))
                  .header("Origin", "http://evil.example.com")
                  .header("Content-Type", "application/json")
                  .PUT(HttpRequest.BodyPublishers.ofString("{\"agentName\":\"hacked\"}"))
                  .build(),
              HttpResponse.BodyHandlers.ofString());
      assertEquals(403, evilPutOrigin.statusCode());

      // Reject mutating endpoints with non-loopback Host header (DNS rebinding protection)
      for (String path : new String[] {"/api/heartbeat", "/api/safety"}) {
        String body = "{\"allowMutations\":true}";
        String rawRequest =
            "POST "
                + path
                + " HTTP/1.1\r\n"
                + "Host: evil.example.com:"
                + port
                + "\r\n"
                + "Content-Type: application/json\r\n"
                + "Content-Length: "
                + body.length()
                + "\r\n"
                + "Connection: close\r\n"
                + "\r\n"
                + body;
        try (Socket socket = new Socket("127.0.0.1", port)) {
          OutputStream socketOut = socket.getOutputStream();
          socketOut.write(rawRequest.getBytes(StandardCharsets.UTF_8));
          socketOut.flush();
          InputStream in = socket.getInputStream();
          String response = new String(in.readAllBytes(), StandardCharsets.UTF_8);
          assertTrue(
              response.startsWith("HTTP/1.1 403 "),
              "Expected 403 for evil Host on " + path + ", got: " + response);
        }
      }
      assertFalse(core.status().allowMutations());

      // Allow legitimate loopback heartbeat call
      HttpResponse<String> okHeartbeat =
          client.send(
              HttpRequest.newBuilder(URI.create(base + "/api/heartbeat"))
                  .header("Origin", base)
                  .POST(HttpRequest.BodyPublishers.noBody())
                  .build(),
              HttpResponse.BodyHandlers.ofString());
      assertEquals(200, okHeartbeat.statusCode());
      assertTrue(okHeartbeat.body().contains("NOT_PAIRED"));
    } finally {
      web.stop();
    }
  }

  @Test
  void resolveContainedPathRejectsTraversalAbsoluteAndEscapingSymlinks() throws IOException {
    Path root = Files.createDirectories(tempDir.resolve("allowed-root"));
    Path outside = Files.createDirectories(tempDir.resolve("outside-secret"));
    Path insideFile = Files.writeString(root.resolve("movie.mkv"), "synthetic");
    Path outsideFile = Files.writeString(outside.resolve("secret.txt"), "secret");

    Path resolved = AgentCoreService.resolveContainedPath(root, "movie.mkv");
    assertEquals(insideFile.toRealPath(), resolved);

    assertThrows(
        IllegalArgumentException.class,
        () -> AgentCoreService.resolveContainedPath(root, "../outside-secret/secret.txt"));
    assertThrows(
        IllegalArgumentException.class,
        () -> AgentCoreService.resolveContainedPath(root, outsideFile.toAbsolutePath().toString()));

    Path symlink = root.resolve("escape-link.txt");
    Files.createSymbolicLink(symlink, outsideFile);
    assertThrows(
        IllegalArgumentException.class,
        () -> AgentCoreService.resolveContainedPath(root, "escape-link.txt"));
  }
}
