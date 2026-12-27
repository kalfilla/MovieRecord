package kalfilla.movierecord.storage.internal.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.nimbusds.jwt.JWTClaimsSet;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;
import kalfilla.movierecord.security.ApiException;
import kalfilla.movierecord.security.GlobalProblemDetailHandler;
import kalfilla.movierecord.security.IdentityVerifier;
import kalfilla.movierecord.storage.internal.repository.StorageDomainRepository;
import kalfilla.movierecord.storage.internal.service.AgentPackageService;
import kalfilla.movierecord.storage.internal.service.StorageDomainService;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class AgentProtocolControllerTest {
  private static final String ADMIN_AUTH = "Bearer synthetic-admin-token";

  private final IdentityVerifier identity = mock(IdentityVerifier.class);
  private final StorageDomainRepository repository = mock(StorageDomainRepository.class);
  private final StorageDomainService service = new StorageDomainService(repository);
  private final AgentPackageService packageService = new AgentPackageService("");
  private final MockMvc mockMvc =
      MockMvcBuilders.standaloneSetup(
              new StorageAgentsController(identity, service, packageService),
              new AgentProtocolController(service))
          .setControllerAdvice(new GlobalProblemDetailHandler())
          .build();

  @Test
  void createsPairingTokenWithSha256HashAndReturnsTemplates() throws Exception {
    when(identity.requireIdentity(ADMIN_AUTH))
        .thenReturn(new JWTClaimsSet.Builder().subject("admin-1").build());

    AtomicReference<String> storedHash = new AtomicReference<>();
    doAnswer(
            inv -> {
              storedHash.set(inv.getArgument(1, String.class));
              return null;
            })
        .when(repository)
        .createPairingToken(
            any(UUID.class),
            anyString(),
            eq("home-nas-agent"),
            eq("https://media.example.local"),
            eq("admin-1"),
            any(Instant.class));

    String response =
        mockMvc
            .perform(
                post("/api/v1/storage/agents/pairing-tokens")
                    .header("Authorization", ADMIN_AUTH)
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(
                        "{\"agentName\":\"home-nas-agent\",\"serverUrl\":\"https://media.example.local/\"}"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.pairingCode").isNotEmpty())
            .andExpect(jsonPath("$.agentName").value("home-nas-agent"))
            .andExpect(jsonPath("$.serverUrl").value("https://media.example.local"))
            .andExpect(jsonPath("$.expiresAt").isNotEmpty())
            .andExpect(
                jsonPath("$.iniTemplate").value(org.hamcrest.Matchers.containsString("[agent]")))
            .andExpect(
                jsonPath("$.windowsInstallerCommand")
                    .value(org.hamcrest.Matchers.containsString("install.ps1")))
            .andReturn()
            .getResponse()
            .getContentAsString();

    assertThat(storedHash.get()).hasSize(64);
    assertThat(response).doesNotContain(storedHash.get());
  }

  @Test
  void rejectsInvalidServerUrlAndForbiddenCallerOnPairingTokenCreation() throws Exception {
    mockMvc
        .perform(
            post("/api/v1/storage/agents/pairing-tokens")
                .header("Authorization", ADMIN_AUTH)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"agentName\":\"bad-agent\",\"serverUrl\":\"ftp://example.com\"}"))
        .andExpect(status().isBadRequest())
        .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
        .andExpect(jsonPath("$.code").value("INVALID_SERVER_URL"));

    doThrow(
            new ApiException(
                HttpStatus.FORBIDDEN, "FORBIDDEN", "Catalog administrator role required", Map.of()))
        .when(identity)
        .requireCatalogAdmin("Bearer dev");

    mockMvc
        .perform(
            post("/api/v1/storage/agents/pairing-tokens")
                .header("Authorization", "Bearer dev")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"agentName\":\"a\",\"serverUrl\":\"http://localhost:4200\"}"))
        .andExpect(status().isForbidden())
        .andExpect(jsonPath("$.code").value("FORBIDDEN"));
  }

  @Test
  void pairsAgentAndValidatesInvalidExpiredAndRedeemedCodes() throws Exception {
    String code = "MR-AB12-CD34";
    String codeHash = sha256Hex(code);
    UUID tokenId = UUID.randomUUID();

    // Invalid code -> 400
    when(repository.findPairingTokenByHash(sha256Hex("MR-XXXX-YYYY"))).thenReturn(Optional.empty());
    mockMvc
        .perform(
            post("/api/v1/agent/pair")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"pairingCode\":\"MR-XXXX-YYYY\",\"hostLabel\":\"host-1\"}"))
        .andExpect(status().isBadRequest())
        .andExpect(jsonPath("$.code").value("INVALID_PAIRING_CODE"));

    // Expired code -> 410
    when(repository.findPairingTokenByHash(codeHash))
        .thenReturn(
            Optional.of(
                new StorageDomainRepository.AgentPairingTokenRow(
                    tokenId,
                    codeHash,
                    "nas-agent",
                    "http://localhost:4200",
                    "admin-1",
                    Instant.now().minusSeconds(60),
                    null,
                    null)));
    mockMvc
        .perform(
            post("/api/v1/agent/pair")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"pairingCode\":\"MR-AB12-CD34\"}"))
        .andExpect(status().isGone())
        .andExpect(jsonPath("$.code").value("PAIRING_CODE_EXPIRED"));

    // Already redeemed code -> 410
    when(repository.findPairingTokenByHash(codeHash))
        .thenReturn(
            Optional.of(
                new StorageDomainRepository.AgentPairingTokenRow(
                    tokenId,
                    codeHash,
                    "nas-agent",
                    "http://localhost:4200",
                    "admin-1",
                    Instant.now().plusSeconds(600),
                    Instant.now().minusSeconds(5),
                    UUID.randomUUID())));
    mockMvc
        .perform(
            post("/api/v1/agent/pair")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"pairingCode\":\"MR-AB12-CD34\"}"))
        .andExpect(status().isGone())
        .andExpect(jsonPath("$.code").value("PAIRING_CODE_EXPIRED"));

    // Valid code -> 200 and stores hashed token
    when(repository.findPairingTokenByHash(codeHash))
        .thenReturn(
            Optional.of(
                new StorageDomainRepository.AgentPairingTokenRow(
                    tokenId,
                    codeHash,
                    "nas-agent",
                    "http://localhost:4200",
                    "admin-1",
                    Instant.now().plusSeconds(600),
                    null,
                    null)));
    when(repository.redeemPairingToken(eq(tokenId), any(UUID.class))).thenReturn(1);

    mockMvc
        .perform(
            post("/api/v1/agent/pair")
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    "{\"pairingCode\":\"mr-ab12-cd34\",\"agentName\":\"my-win-agent\",\"hostLabel\":\"WORKSTATION\",\"allowedRoots\":[\"D:/Media\"]}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.agentId").isNotEmpty())
        .andExpect(jsonPath("$.agentName").value("my-win-agent"))
        .andExpect(jsonPath("$.serverUrl").value("http://localhost:4200"))
        .andExpect(jsonPath("$.agentToken").value(org.hamcrest.Matchers.startsWith("mr_agt_")));

    verify(repository)
        .createPairedAgent(
            any(UUID.class),
            eq("my-win-agent"),
            eq("WORKSTATION"),
            anyString(),
            eq("http://localhost:4200"),
            eq("[\"D:/Media\"]"));
  }

  @Test
  void authenticatesAgentHeartbeatAndHandlesRevocation() throws Exception {
    // Missing token -> 401
    mockMvc
        .perform(post("/api/v1/agent/heartbeat"))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.code").value("INVALID_AGENT_TOKEN"));

    String token = "mr_agt_synthetic_token_12345";
    String tokenHash = sha256Hex(token);
    UUID agentId = UUID.randomUUID();

    when(repository.findActiveAgentByTokenHash(tokenHash))
        .thenReturn(
            Optional.of(
                new StorageDomainRepository.ActiveAgentAuthRow(
                    agentId, "win-agent", "http://localhost:4200")));
    when(repository.recordAuthenticatedHeartbeat(
            eq(agentId), eq("[\"/data\"]"), eq(false), eq("WIN-HOST")))
        .thenReturn(1);

    mockMvc
        .perform(
            post("/api/v1/agent/heartbeat")
                .header("X-Agent-Token", token)
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    "{\"allowedRoots\":[\"/data\"],\"allowMutations\":false,\"hostLabel\":\"WIN-HOST\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.agentId").value(agentId.toString()))
        .andExpect(jsonPath("$.status").value("ONLINE"))
        .andExpect(jsonPath("$.serverTime").isNotEmpty());

    // Revoked/unknown token -> 401
    when(repository.findActiveAgentByTokenHash(sha256Hex("revoked-token")))
        .thenReturn(Optional.empty());
    mockMvc
        .perform(post("/api/v1/agent/heartbeat").header("X-Agent-Token", "revoked-token"))
        .andExpect(status().isUnauthorized())
        .andExpect(jsonPath("$.code").value("INVALID_AGENT_TOKEN"));
    verify(repository, times(1)).recordAuthenticatedHeartbeat(any(), any(), any(), any());

    // Admin revoke -> 200 and 404
    when(repository.revokeAgent(agentId)).thenReturn(1);
    mockMvc
        .perform(
            post("/api/v1/storage/agents/{id}/revoke", agentId).header("Authorization", ADMIN_AUTH))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.id").value(agentId.toString()))
        .andExpect(jsonPath("$.status").value("REVOKED"));

    UUID missingId = UUID.randomUUID();
    when(repository.revokeAgent(missingId)).thenReturn(0);
    mockMvc
        .perform(
            post("/api/v1/storage/agents/{id}/revoke", missingId)
                .header("Authorization", ADMIN_AUTH))
        .andExpect(status().isNotFound())
        .andExpect(jsonPath("$.code").value("AGENT_NOT_FOUND"));
  }

  private static String sha256Hex(String value) throws Exception {
    MessageDigest md = MessageDigest.getInstance("SHA-256");
    return HexFormat.of().formatHex(md.digest(value.getBytes(StandardCharsets.UTF_8)));
  }
}
