package kalfilla.movierecord.agent;

import io.javalin.Javalin;
import io.javalin.http.Context;
import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

/** Loopback-only Javalin 6 web UI and local JSON control API (127.0.0.1). */
public final class AgentWebServer {
  private final AgentCoreService core;
  private Javalin app;

  public AgentWebServer(AgentCoreService core) {
    this.core = core;
  }

  public int start(int port) {
    this.app =
        Javalin.create()
            .get("/", ctx -> serveStatic(ctx, "/web/index.html", "text/html; charset=utf-8"))
            .get("/app.css", ctx -> serveStatic(ctx, "/web/app.css", "text/css; charset=utf-8"))
            .get(
                "/app.js",
                ctx -> serveStatic(ctx, "/web/app.js", "application/javascript; charset=utf-8"))
            .get(
                "/api/status",
                ctx -> {
                  applyCors(ctx, core.status().serverUrl());
                  ctx.json(core.status());
                })
            .get("/api/config", ctx -> ctx.json(core.configView()))
            .put(
                "/api/config",
                ctx -> {
                  if (!enforceLoopbackMutation(ctx)) {
                    return;
                  }
                  Map<?, ?> body = ctx.bodyAsClass(Map.class);
                  String agentName = asString(body.get("agentName"));
                  String hostLabel = asString(body.get("hostLabel"));
                  String serverUrl = asString(body.get("serverUrl"));
                  Integer nextPort = body.get("port") instanceof Number n ? n.intValue() : null;
                  try {
                    ctx.json(core.updateConfig(agentName, hostLabel, serverUrl, nextPort));
                  } catch (IllegalArgumentException ex) {
                    ctx.status(400).json(Map.of("error", ex.getMessage()));
                  }
                })
            .get(
                "/api/config/export",
                ctx -> {
                  ctx.contentType("text/plain; charset=utf-8");
                  ctx.header(
                      "Content-Disposition", "attachment; filename=\"movierecord-agent.ini\"");
                  ctx.header("X-Content-Type-Options", "nosniff");
                  ctx.result(core.exportIniTemplate());
                })
            .post(
                "/api/roots",
                ctx -> {
                  if (!enforceLoopbackMutation(ctx)) {
                    return;
                  }
                  Map<?, ?> body = ctx.bodyAsClass(Map.class);
                  String path = asString(body.get("path"));
                  try {
                    core.addRoot(path);
                    ctx.json(core.status());
                  } catch (IllegalArgumentException ex) {
                    ctx.status(400).json(Map.of("error", ex.getMessage()));
                  }
                })
            .delete(
                "/api/roots",
                ctx -> {
                  if (!enforceLoopbackMutation(ctx)) {
                    return;
                  }
                  String path = ctx.queryParam("path");
                  if ((path == null || path.isBlank()) && !ctx.body().isBlank()) {
                    Map<?, ?> body = ctx.bodyAsClass(Map.class);
                    path = asString(body.get("path"));
                  }
                  core.removeRoot(path);
                  ctx.json(core.status());
                })
            .post(
                "/api/pair",
                ctx -> {
                  if (!enforceLoopbackMutation(ctx)) {
                    return;
                  }
                  Map<?, ?> body = ctx.bodyAsClass(Map.class);
                  String pairingCode = asString(body.get("pairingCode"));
                  try {
                    ctx.json(core.pair(pairingCode));
                  } catch (IllegalArgumentException ex) {
                    ctx.status(400).json(Map.of("error", ex.getMessage()));
                  } catch (AgentBackendClient.AgentClientException ex) {
                    int status = ex.statusCode() >= 400 ? ex.statusCode() : 502;
                    ctx.status(status).json(Map.of("error", ex.getMessage()));
                  }
                })
            .post(
                "/api/heartbeat",
                ctx -> {
                  if (!enforceLoopbackMutation(ctx)) {
                    return;
                  }
                  try {
                    ctx.json(core.sendHeartbeat());
                  } catch (AgentBackendClient.AgentClientException ex) {
                    int status = ex.statusCode() >= 400 ? ex.statusCode() : 502;
                    ctx.status(status).json(Map.of("error", ex.getMessage()));
                  }
                })
            .post(
                "/api/safety",
                ctx -> {
                  if (!enforceLoopbackMutation(ctx)) {
                    return;
                  }
                  Map<?, ?> body = ctx.bodyAsClass(Map.class);
                  Object flag = body.get("allowMutations");
                  if (flag instanceof Boolean b) {
                    core.setAllowMutations(b);
                  }
                  ctx.json(core.status());
                })
            .get("/api/logs", ctx -> ctx.json(Map.of("logs", core.recentLogs())))
            .start("127.0.0.1", port);
    return app.port();
  }

  public void stop() {
    if (app != null) {
      app.stop();
      app = null;
    }
  }

  private void serveStatic(Context ctx, String resourcePath, String contentType) {
    try (InputStream in = AgentWebServer.class.getResourceAsStream(resourcePath)) {
      if (in == null) {
        ctx.status(404).result("Not found");
        return;
      }
      ctx.contentType(contentType);
      ctx.header("X-Content-Type-Options", "nosniff");
      ctx.result(new String(in.readAllBytes(), StandardCharsets.UTF_8));
    } catch (IOException ex) {
      ctx.status(500).result("Unable to load embedded resource");
    }
  }

  private static void applyCors(Context ctx, String serverUrl) {
    String origin = ctx.header("Origin");
    if (origin == null || origin.isBlank()) {
      return;
    }
    Set<String> allowedOrigins = computeAllowedOrigins(serverUrl);
    if (allowedOrigins.contains(origin)) {
      ctx.header("Access-Control-Allow-Origin", origin);
      ctx.header("Vary", "Origin");
    }
  }

  private static Set<String> computeAllowedOrigins(String serverUrl) {
    Set<String> origins = new HashSet<>();
    origins.add("http://localhost:4200");
    origins.add("http://127.0.0.1:4200");
    if (serverUrl != null && !serverUrl.isBlank()) {
      try {
        URI uri = URI.create(serverUrl.trim());
        if (uri.getScheme() != null && uri.getHost() != null) {
          int port = uri.getPort();
          String origin = uri.getScheme() + "://" + uri.getHost() + (port > 0 ? ":" + port : "");
          origins.add(origin);
        }
      } catch (IllegalArgumentException ignored) {
        // Ignore malformed configured serverUrl
      }
    }
    return Set.copyOf(origins);
  }

  private static boolean enforceLoopbackMutation(Context ctx) {
    String hostHeader = ctx.header("Host");
    if (!isLoopbackHostHeader(hostHeader)) {
      ctx.status(403)
          .json(Map.of("error", "FORBIDDEN", "reason", "Non-loopback Host header rejected"));
      return false;
    }
    String originHeader = ctx.header("Origin");
    if (originHeader != null && !originHeader.isBlank() && !isLoopbackOrigin(originHeader)) {
      ctx.status(403)
          .json(Map.of("error", "FORBIDDEN", "reason", "Non-loopback Origin header rejected"));
      return false;
    }
    return true;
  }

  private static boolean isLoopbackHostHeader(String hostHeader) {
    if (hostHeader == null || hostHeader.isBlank()) {
      return false;
    }
    String trimmed = hostHeader.trim();
    String host;
    if (trimmed.startsWith("[")) {
      int closeBracket = trimmed.indexOf(']');
      if (closeBracket < 0) {
        return false;
      }
      host = trimmed.substring(1, closeBracket);
    } else {
      int colon = trimmed.indexOf(':');
      if (colon >= 0) {
        if (trimmed.indexOf(':', colon + 1) >= 0) {
          return false;
        }
        host = trimmed.substring(0, colon);
      } else {
        host = trimmed;
      }
    }
    return "127.0.0.1".equalsIgnoreCase(host) || "localhost".equalsIgnoreCase(host);
  }

  private static boolean isLoopbackOrigin(String originHeader) {
    try {
      URI uri = URI.create(originHeader.trim());
      String scheme = uri.getScheme();
      String host = uri.getHost();
      if (scheme == null || host == null) {
        return false;
      }
      if (!"http".equalsIgnoreCase(scheme) && !"https".equalsIgnoreCase(scheme)) {
        return false;
      }
      return "127.0.0.1".equalsIgnoreCase(host) || "localhost".equalsIgnoreCase(host);
    } catch (IllegalArgumentException ex) {
      return false;
    }
  }

  private static String asString(Object value) {
    return value == null ? null : String.valueOf(value);
  }
}
