package kalfilla.movierecord.storage.internal.controller;

import io.swagger.v3.oas.annotations.Operation;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import kalfilla.movierecord.security.ApiException;
import kalfilla.movierecord.security.IdentityVerifier;
import kalfilla.movierecord.storage.internal.service.AgentPackageService;
import kalfilla.movierecord.storage.internal.service.StorageDomainService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/storage/agents")
@RequiredArgsConstructor
public class StorageAgentsController {
  private final IdentityVerifier identity;
  private final StorageDomainService service;
  private final AgentPackageService packageService;

  public record DiscoveryAgentResponse(
      UUID id,
      String name,
      String hostLabel,
      boolean allowMutations,
      String status,
      String allowedRootsJson,
      Instant lastHeartbeatAt) {}

  public record AgentHeartbeatResponse(UUID id, String status) {}

  public record CreatePairingTokenRequest(String agentName, String serverUrl) {}

  public record PairingTokenResponse(
      String pairingCode,
      String agentName,
      String serverUrl,
      Instant expiresAt,
      String iniTemplate,
      String windowsInstallerCommand) {}

  public record RevokeAgentResponse(UUID id, String status) {}

  public record AgentPackageOptionResponse(
      String id, String label, String mode, boolean nativeJpackage, boolean available) {}

  public record AgentPackageOptionsResponse(
      String hostOs,
      boolean jpackageAvailable,
      boolean baseJarAvailable,
      List<AgentPackageOptionResponse> targets) {}

  public record CreateAgentPackageRequest(String os, String agentName, String serverUrl) {}

  @Operation(summary = "List discovery agents")
  @GetMapping
  public List<DiscoveryAgentResponse> agents(
      @RequestHeader(value = "Authorization", required = false) String auth) {
    identity.requireCatalogAdmin(auth);
    return service.agents().stream()
        .map(
            a ->
                new DiscoveryAgentResponse(
                    a.id(),
                    a.name(),
                    a.hostLabel(),
                    a.allowMutations(),
                    a.status(),
                    a.allowedRootsJson(),
                    a.lastHeartbeatAt()))
        .toList();
  }

  @Operation(summary = "Record a discovery agent heartbeat")
  @PostMapping("/{id}/heartbeat")
  public AgentHeartbeatResponse heartbeat(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @PathVariable UUID id) {
    identity.requireCatalogAdmin(auth);
    service.recordAgentHeartbeat(id);
    return new AgentHeartbeatResponse(id, "ONLINE");
  }

  @Operation(summary = "Create a one-time pairing token for a local discovery agent")
  @PostMapping("/pairing-tokens")
  public ResponseEntity<PairingTokenResponse> createPairingToken(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @RequestBody(required = false) CreatePairingTokenRequest request) {
    identity.requireCatalogAdmin(auth);
    if (request == null) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_PAIRING_REQUEST",
          "Pairing token request body must not be null",
          Map.of());
    }
    var claims = identity.requireIdentity(auth);
    String createdBy =
        (claims != null && claims.getSubject() != null && !claims.getSubject().isBlank())
            ? claims.getSubject()
            : "admin";
    var result = service.createPairingToken(request.agentName(), request.serverUrl(), createdBy);
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(
            new PairingTokenResponse(
                result.pairingCode(),
                result.agentName(),
                result.serverUrl(),
                result.expiresAt(),
                result.iniTemplate(),
                result.windowsInstallerCommand()));
  }

  @Operation(summary = "Revoke a discovery agent token and mark the agent revoked")
  @PostMapping("/{id}/revoke")
  public RevokeAgentResponse revokeAgent(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @PathVariable UUID id) {
    identity.requireCatalogAdmin(auth);
    service.revokeAgent(id);
    return new RevokeAgentResponse(id, "REVOKED");
  }

  @Operation(summary = "List available OS packaging options for the local discovery agent")
  @GetMapping("/packages/options")
  public AgentPackageOptionsResponse packageOptions(
      @RequestHeader(value = "Authorization", required = false) String auth) {
    identity.requireCatalogAdmin(auth);
    var opts = packageService.options();
    return new AgentPackageOptionsResponse(
        opts.hostOs(),
        opts.jpackageAvailable(),
        opts.baseJarAvailable(),
        opts.targets().stream()
            .map(
                t ->
                    new AgentPackageOptionResponse(
                        t.id(), t.label(), t.mode(), t.nativeJpackage(), t.available()))
            .toList());
  }

  @Operation(
      summary =
          "Repackage the local discovery agent JAR with baked-in serverUrl/name and wrap for the"
              + " selected OS")
  @PostMapping("/packages")
  public ResponseEntity<byte[]> createPackage(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @RequestBody(required = false) CreateAgentPackageRequest request) {
    identity.requireCatalogAdmin(auth);
    if (request == null) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_PACKAGE_REQUEST",
          "Agent package request body must not be null",
          Map.of());
    }
    var built = packageService.buildPackage(request.os(), request.agentName(), request.serverUrl());
    return ResponseEntity.ok()
        .contentType(MediaType.parseMediaType(built.contentType()))
        .cacheControl(CacheControl.noStore())
        .header(
            HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + built.filename() + "\"")
        .header("X-Content-Type-Options", "nosniff")
        .header("X-MovieRecord-Package-Mode", built.mode())
        .body(built.bytes());
  }
}
