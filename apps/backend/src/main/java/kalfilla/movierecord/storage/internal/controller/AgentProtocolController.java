package kalfilla.movierecord.storage.internal.controller;

import io.swagger.v3.oas.annotations.Operation;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import kalfilla.movierecord.security.ApiException;
import kalfilla.movierecord.storage.internal.service.StorageDomainService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/agent")
@RequiredArgsConstructor
public class AgentProtocolController {
  private final StorageDomainService service;

  public record PairAgentRequest(
      String pairingCode, String agentName, String hostLabel, List<String> allowedRoots) {}

  public record PairAgentResponse(
      UUID agentId, String agentName, String serverUrl, String agentToken) {}

  public record AgentProtocolHeartbeatRequest(
      List<String> allowedRoots, Boolean allowMutations, String hostLabel) {}

  public record AgentProtocolHeartbeatResponse(UUID agentId, String status, Instant serverTime) {}

  @Operation(summary = "Redeem a one-time pairing code and register a discovery agent")
  @PostMapping("/pair")
  public PairAgentResponse pair(@RequestBody(required = false) PairAgentRequest request) {
    if (request == null) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_PAIRING_CODE",
          "Pairing request body must not be null",
          Map.of("pairingCode", "must not be blank"));
    }
    var result =
        service.pairAgent(
            request.pairingCode(),
            request.agentName(),
            request.hostLabel(),
            request.allowedRoots());
    return new PairAgentResponse(
        result.agentId(), result.agentName(), result.serverUrl(), result.agentToken());
  }

  @Operation(summary = "Record an authenticated outbound heartbeat from a discovery agent")
  @PostMapping("/heartbeat")
  public AgentProtocolHeartbeatResponse heartbeat(
      @RequestHeader(value = "X-Agent-Token", required = false) String agentToken,
      @RequestBody(required = false) AgentProtocolHeartbeatRequest request) {
    List<String> allowedRoots = request == null ? null : request.allowedRoots();
    Boolean allowMutations = request == null ? null : request.allowMutations();
    String hostLabel = request == null ? null : request.hostLabel();
    var result =
        service.recordAgentProtocolHeartbeat(agentToken, allowedRoots, allowMutations, hostLabel);
    return new AgentProtocolHeartbeatResponse(
        result.agentId(), result.status(), result.serverTime());
  }
}
