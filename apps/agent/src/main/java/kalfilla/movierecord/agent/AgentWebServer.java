package kalfilla.movierecord.agent;

import io.javalin.Javalin;
import java.net.URI;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

/** Loopback-only Javalin 6 web UI and local JSON control API (127.0.0.1:4820). */
public final class AgentWebServer {
  private final AgentCoreService core;
  private Javalin app;

  public AgentWebServer(AgentCoreService core) {
    this.core = core;
  }

  public int start(int port) {
    Set<String> allowedOrigins = computeAllowedOrigins(core.status().serverUrl());
    this.app =
        Javalin.create()
            .get("/", ctx -> ctx.html(buildStarfieldHtml()))
            .get(
                "/api/status",
                ctx -> {
                  String origin = ctx.header("Origin");
                  if (origin != null && allowedOrigins.contains(origin)) {
                    ctx.header("Access-Control-Allow-Origin", origin);
                    ctx.header("Vary", "Origin");
                  }
                  ctx.json(core.status());
                })
            .post(
                "/api/heartbeat",
                ctx -> {
                  core.recordHeartbeat();
                  ctx.json(core.status());
                })
            .post(
                "/api/safety",
                ctx -> {
                  Map<?, ?> body = ctx.bodyAsClass(Map.class);
                  Object flag = body.get("allowMutations");
                  if (flag instanceof Boolean b) {
                    core.setAllowMutations(b);
                  }
                  ctx.json(core.status());
                })
            .start("127.0.0.1", port);
    return app.port();
  }

  public void stop() {
    if (app != null) {
      app.stop();
      app = null;
    }
  }

  private String buildStarfieldHtml() {
    var s = core.status();
    StringBuilder roots = new StringBuilder();
    for (String r : s.allowedRoots()) {
      roots.append("<li>").append(escapeHtml(r)).append("</li>");
    }
    return """
        <!doctype html>
        <html lang="en">
        <head>
          <meta charset="utf-8" />
          <title>MovieRecord · Local Discovery Agent</title>
          <style>
            body{margin:0;background:#0d131f;color:#f1f5f9;font-family:system-ui,sans-serif;padding:24px;}
            .card{max-width:760px;margin:0 auto;background:#131b29;border:1px solid #283448;border-top:3px solid #00e5ff;border-radius:10px;padding:24px;}
            h1{margin:0 0 4px;font-size:1.3rem;color:#00e5ff;letter-spacing:.04em;}
            .muted{color:#94a3b8;font-size:.9rem;}
            .badge{display:inline-block;padding:3px 10px;border-radius:999px;font-size:.75rem;font-weight:700;background:#1e293b;color:#22c55e;border:1px solid #22c55e;}
            ul{font-family:ui-monospace,monospace;font-size:.85rem;color:#cbd5e1;}
          </style>
        </head>
        <body>
          <div class="card">
            <h1>Local Discovery Agent</h1>
            <p class="muted">%s (%s) · Loopback 127.0.0.1 · Outbound-only HTTPS</p>
            <p><span class="badge">allow_mutations = %s</span></p>
            <h3>Allowed Roots</h3>
            <ul>%s</ul>
            <p class="muted">Server: %s · Last heartbeat: %s</p>
          </div>
        </body>
        </html>
        """
        .formatted(
            escapeHtml(s.agentName()),
            escapeHtml(s.hostLabel()),
            s.allowMutations(),
            roots,
            escapeHtml(s.serverUrl()),
            escapeHtml(s.lastHeartbeat()));
  }

  private static Set<String> computeAllowedOrigins(String serverUrl) {
    Set<String> origins = new HashSet<>();
    if (serverUrl != null && !serverUrl.isBlank()) {
      try {
        URI uri = URI.create(serverUrl.trim());
        if (uri.getScheme() != null && uri.getHost() != null) {
          int port = uri.getPort();
          String origin =
              uri.getScheme() + "://" + uri.getHost() + (port > 0 ? ":" + port : "");
          origins.add(origin);
          if ("localhost".equalsIgnoreCase(uri.getHost())
              || "127.0.0.1".equals(uri.getHost())) {
            origins.add("http://localhost:4200");
            origins.add("http://127.0.0.1:4200");
          }
        }
      } catch (IllegalArgumentException ignored) {
        // Ignore malformed configured serverUrl
      }
    }
    return Set.copyOf(origins);
  }

  private static String escapeHtml(String value) {
    return value
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace("\"", "&quot;");
  }
}
