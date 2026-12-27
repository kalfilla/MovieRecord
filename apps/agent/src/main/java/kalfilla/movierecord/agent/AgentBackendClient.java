package kalfilla.movierecord.agent;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/** Outbound HTTPS/HTTP client for the MovieRecord backend Agent Protocol API. */
public class AgentBackendClient {
  private static final Duration CONNECT_TIMEOUT = Duration.ofSeconds(5);
  private static final Duration REQUEST_TIMEOUT = Duration.ofSeconds(10);

  private final HttpClient httpClient;
  private final ObjectMapper mapper = new ObjectMapper();

  public AgentBackendClient() {
    this(HttpClient.newBuilder().connectTimeout(CONNECT_TIMEOUT).build());
  }

  public AgentBackendClient(HttpClient httpClient) {
    this.httpClient = httpClient;
  }

  public record PairResponse(
      String agentId, String agentName, String serverUrl, String agentToken) {}

  public record HeartbeatResponse(String agentId, String status, String serverTime) {}

  public static final class AgentClientException extends RuntimeException {
    private final int statusCode;

    public AgentClientException(int statusCode, String message) {
      super(message);
      this.statusCode = statusCode;
    }

    public int statusCode() {
      return statusCode;
    }
  }

  public PairResponse pair(
      String serverUrl,
      String pairingCode,
      String agentName,
      String hostLabel,
      List<String> allowedRoots) {
    String base = normalizeBaseUrl(serverUrl);
    Map<String, Object> payload = new LinkedHashMap<>();
    payload.put("pairingCode", pairingCode);
    payload.put("agentName", agentName);
    payload.put("hostLabel", hostLabel);
    payload.put("allowedRoots", allowedRoots);

    JsonNode json = postJson(base + "/api/v1/agent/pair", null, payload);
    return new PairResponse(
        json.path("agentId").asText(""),
        json.path("agentName").asText(agentName),
        json.path("serverUrl").asText(base),
        json.path("agentToken").asText(""));
  }

  public HeartbeatResponse sendHeartbeat(
      String serverUrl,
      String agentToken,
      List<String> allowedRoots,
      boolean allowMutations,
      String hostLabel) {
    String base = normalizeBaseUrl(serverUrl);
    if (agentToken == null || agentToken.isBlank()) {
      throw new AgentClientException(401, "Agent token is not configured");
    }
    Map<String, Object> payload = new LinkedHashMap<>();
    payload.put("allowedRoots", allowedRoots);
    payload.put("allowMutations", allowMutations);
    payload.put("hostLabel", hostLabel);

    JsonNode json = postJson(base + "/api/v1/agent/heartbeat", agentToken, payload);
    return new HeartbeatResponse(
        json.path("agentId").asText(""),
        json.path("status").asText("ONLINE"),
        json.path("serverTime").asText(""));
  }

  private JsonNode postJson(String url, String agentToken, Map<String, Object> payload) {
    try {
      String body = mapper.writeValueAsString(payload);
      HttpRequest.Builder builder =
          HttpRequest.newBuilder(URI.create(url))
              .timeout(REQUEST_TIMEOUT)
              .header("Content-Type", "application/json")
              .header("Accept", "application/json")
              .POST(HttpRequest.BodyPublishers.ofString(body, StandardCharsets.UTF_8));
      if (agentToken != null && !agentToken.isBlank()) {
        builder.header("X-Agent-Token", agentToken);
      }
      HttpResponse<String> response =
          httpClient.send(
              builder.build(), HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
      int status = response.statusCode();
      String respBody = response.body() == null ? "" : response.body();
      if (status < 200 || status >= 300) {
        String message = extractErrorMessage(status, respBody);
        throw new AgentClientException(status, message);
      }
      return mapper.readTree(respBody);
    } catch (AgentClientException ex) {
      throw ex;
    } catch (InterruptedException ex) {
      Thread.currentThread().interrupt();
      throw new AgentClientException(0, "Backend request interrupted");
    } catch (IOException | IllegalArgumentException ex) {
      throw new AgentClientException(0, "Unable to reach backend: " + ex.getMessage());
    }
  }

  private String extractErrorMessage(int status, String respBody) {
    try {
      JsonNode node = mapper.readTree(respBody);
      String code = node.path("code").asText("");
      String detail = node.path("detail").asText("");
      if (!code.isBlank() && !detail.isBlank()) {
        return code + ": " + detail;
      }
      if (!detail.isBlank()) {
        return detail;
      }
      if (!code.isBlank()) {
        return code;
      }
    } catch (IOException ignored) {
      // Fallback to status code message
    }
    return "Backend returned HTTP " + status;
  }

  private static String normalizeBaseUrl(String raw) {
    if (raw == null || raw.isBlank()) {
      throw new AgentClientException(400, "Server URL is not configured");
    }
    String trimmed = raw.trim();
    while (trimmed.endsWith("/")) {
      trimmed = trimmed.substring(0, trimmed.length() - 1);
    }
    URI uri = URI.create(trimmed);
    String scheme = uri.getScheme();
    if (scheme == null
        || (!"http".equalsIgnoreCase(scheme) && !"https".equalsIgnoreCase(scheme))
        || uri.getHost() == null
        || uri.getHost().isBlank()) {
      throw new AgentClientException(400, "Server URL must use http or https scheme");
    }
    return trimmed;
  }
}
