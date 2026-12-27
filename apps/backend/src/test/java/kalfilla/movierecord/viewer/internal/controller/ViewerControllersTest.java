package kalfilla.movierecord.viewer.internal.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.nimbusds.jwt.JWTClaimsSet;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicReference;
import kalfilla.movierecord.security.GlobalProblemDetailHandler;
import kalfilla.movierecord.security.IdentityVerifier;
import kalfilla.movierecord.viewer.internal.repository.ViewerRepository;
import kalfilla.movierecord.viewer.internal.service.ViewerService;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class ViewerControllersTest {
  private static final String AUTH = "Bearer synthetic-admin-token";

  private final IdentityVerifier identity = mock(IdentityVerifier.class);
  private final ViewerRepository repository = mock(ViewerRepository.class);
  private final ViewerService service = new ViewerService(repository);
  private final MockMvc mockMvc =
      MockMvcBuilders.standaloneSetup(
              new ViewerProfilesController(identity, service),
              new ViewerMediaController(identity, service))
          .setControllerAdvice(new GlobalProblemDetailHandler())
          .build();

  @Test
  void supportsHttpRangePartialContentStreaming() throws Exception {
    UUID mediaId = UUID.randomUUID();
    var row =
        new ViewerRepository.ViewerMediaRow(
            mediaId, "Clip", "video", "video/mp4", "Summary", "0123456789ABCDEF");
    when(repository.findViewerMedia(mediaId)).thenReturn(Optional.of(row));
    when(repository.syntheticStreamBytes(row)).thenReturn("0123456789ABCDEF".getBytes());

    mockMvc
        .perform(
            get("/api/v1/viewer/items/{id}/stream", mediaId)
                .header("Authorization", AUTH)
                .header(HttpHeaders.RANGE, "bytes=0-3"))
        .andExpect(status().isPartialContent())
        .andExpect(header().string(HttpHeaders.ACCEPT_RANGES, "bytes"))
        .andExpect(header().string(HttpHeaders.CONTENT_RANGE, "bytes 0-3/16"))
        .andExpect(header().string("X-Content-Type-Options", "nosniff"))
        .andExpect(content().string("0123"));

    mockMvc
        .perform(get("/api/v1/viewer/items/{id}/stream", mediaId).header("Authorization", AUTH))
        .andExpect(status().isOk())
        .andExpect(header().string(HttpHeaders.ACCEPT_RANGES, "bytes"))
        .andExpect(header().string("X-Content-Type-Options", "nosniff"))
        .andExpect(content().string("0123456789ABCDEF"));
  }

  @Test
  void rejectsMalformedAndOutOfBoundsRangeHeadersWithProblemDetail() throws Exception {
    UUID mediaId = UUID.randomUUID();
    var row =
        new ViewerRepository.ViewerMediaRow(
            mediaId, "Clip", "video", "video/mp4", "Summary", "0123456789ABCDEF");
    when(repository.findViewerMedia(mediaId)).thenReturn(Optional.of(row));
    when(repository.syntheticStreamBytes(row)).thenReturn("0123456789ABCDEF".getBytes());

    for (String badRange :
        new String[] {"bytes=abc-def", "bytes=-", "bytes=10-5", "bytes=99-100", "bytes=0-1-2"}) {
      mockMvc
          .perform(
              get("/api/v1/viewer/items/{id}/stream", mediaId)
                  .header("Authorization", AUTH)
                  .header(HttpHeaders.RANGE, badRange))
          .andExpect(status().isRequestedRangeNotSatisfiable())
          .andExpect(header().string(HttpHeaders.CONTENT_RANGE, "bytes */16"))
          .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
          .andExpect(jsonPath("$.type").value("urn:movierecord:error:range-not-satisfiable"))
          .andExpect(jsonPath("$.status").value(416))
          .andExpect(jsonPath("$.code").value("RANGE_NOT_SATISFIABLE"));
    }
  }

  @Test
  void scopesViewerProfilesForNonAdmins() throws Exception {
    var userClaims =
        new JWTClaimsSet.Builder()
            .subject("user-1")
            .claim("realm_access", Map.of("roles", List.of("movierecord-dev")))
            .build();
    var adminClaims =
        new JWTClaimsSet.Builder()
            .subject("admin-1")
            .claim("realm_access", Map.of("roles", List.of("movierecord-user-admin")))
            .build();
    when(identity.requireIdentity("Bearer user")).thenReturn(userClaims);
    when(identity.isAdmin(userClaims)).thenReturn(false);
    when(identity.requireIdentity("Bearer admin")).thenReturn(adminClaims);
    when(identity.isAdmin(adminClaims)).thenReturn(true);

    when(repository.findViewerProfilesForSubject("user-1"))
        .thenReturn(
            List.of(
                new ViewerRepository.ViewerProfileRow(
                    UUID.randomUUID(), "User 1 Profile", "avatar-1", false, false)));

    mockMvc
        .perform(get("/api/v1/viewer/profiles").header("Authorization", "Bearer user"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$[0].displayName").value("User 1 Profile"));
    verify(repository).findViewerProfilesForSubject("user-1");
    verify(repository, never()).findViewerProfiles();

    mockMvc
        .perform(get("/api/v1/viewer/profiles").header("Authorization", "Bearer admin"))
        .andExpect(status().isOk());
    verify(repository).findViewerProfiles();
  }

  @Test
  void supportsViewerProfilePbkdf2PinCreationAndLockoutAfterFiveFailures() throws Exception {
    var ownerClaims = new JWTClaimsSet.Builder().subject("owner-1").build();
    var otherClaims = new JWTClaimsSet.Builder().subject("other-1").build();
    when(identity.requireIdentity("Bearer owner")).thenReturn(ownerClaims);
    when(identity.isAdmin(ownerClaims)).thenReturn(false);
    when(identity.requireIdentity("Bearer other")).thenReturn(otherClaims);
    when(identity.isAdmin(otherClaims)).thenReturn(false);

    AtomicReference<String> capturedHash = new AtomicReference<>();
    doAnswer(
            inv -> {
              capturedHash.set(inv.getArgument(4, String.class));
              return null;
            })
        .when(repository)
        .createViewerProfile(
            any(), eq("owner-1"), eq("Parents"), eq("avatar-1"), anyString(), anyBoolean());

    mockMvc
        .perform(
            post("/api/v1/viewer/profiles")
                .header("Authorization", "Bearer owner")
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    "{\"displayName\":\"Parents\",\"avatar\":\"avatar-1\",\"kidsMode\":false,\"pin\":\"4321\"}"))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.displayName").value("Parents"))
        .andExpect(jsonPath("$.pinProtected").value(true));

    String pinHash = capturedHash.get();
    assertThat(pinHash).startsWith("pbkdf2$");

    UUID profileId = UUID.randomUUID();
    when(repository.findViewerProfileSecurity(profileId))
        .thenReturn(
            Optional.of(
                new ViewerRepository.ViewerProfileSecurityRow(
                    profileId, "owner-1", pinHash, 0, null)));

    // Non-owner is forbidden
    mockMvc
        .perform(
            post("/api/v1/viewer/profiles/{id}/verify-pin", profileId)
                .header("Authorization", "Bearer other")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"pin\":\"4321\"}"))
        .andExpect(status().isForbidden())
        .andExpect(jsonPath("$.code").value("FORBIDDEN"));

    // Valid PIN resets attempts
    mockMvc
        .perform(
            post("/api/v1/viewer/profiles/{id}/verify-pin", profileId)
                .header("Authorization", "Bearer owner")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"pin\":\"4321\"}"))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.verified").value(true))
        .andExpect(jsonPath("$.failedAttempts").value(0));
    verify(repository).updateViewerProfilePinState(profileId, 0, null);

    // 5th consecutive failure locks the profile with 429 PIN_LOCKED
    when(repository.findViewerProfileSecurity(profileId))
        .thenReturn(
            Optional.of(
                new ViewerRepository.ViewerProfileSecurityRow(
                    profileId, "owner-1", pinHash, 4, null)));
    mockMvc
        .perform(
            post("/api/v1/viewer/profiles/{id}/verify-pin", profileId)
                .header("Authorization", "Bearer owner")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"pin\":\"0000\"}"))
        .andExpect(status().isTooManyRequests())
        .andExpect(jsonPath("$.code").value("PIN_LOCKED"));
    verify(repository).updateViewerProfilePinState(eq(profileId), eq(5), any(Instant.class));

    // Subsequent call while locked returns 429 immediately
    when(repository.findViewerProfileSecurity(profileId))
        .thenReturn(
            Optional.of(
                new ViewerRepository.ViewerProfileSecurityRow(
                    profileId, "owner-1", pinHash, 5, Instant.now().plusSeconds(600))));
    mockMvc
        .perform(
            post("/api/v1/viewer/profiles/{id}/verify-pin", profileId)
                .header("Authorization", "Bearer owner")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"pin\":\"4321\"}"))
        .andExpect(status().isTooManyRequests())
        .andExpect(jsonPath("$.code").value("PIN_LOCKED"));
  }
}
