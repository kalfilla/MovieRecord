package kalfilla.movierecord.manager.internal.controller;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.nimbusds.jwt.JWTClaimsSet;
import java.util.Map;
import kalfilla.movierecord.manager.internal.service.AvatarService;
import kalfilla.movierecord.manager.internal.service.ManagerIdentity;
import kalfilla.movierecord.manager.internal.service.UserPreferences;
import kalfilla.movierecord.manager.internal.service.UserPreferencesService;
import kalfilla.movierecord.security.ApiException;
import kalfilla.movierecord.security.GlobalProblemDetailHandler;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class ProfileControllerTest {
  private static final String AUTH = "Bearer synthetic-token";
  private static final String SUBJECT = "subject-1";

  private final ManagerIdentity identity = mock(ManagerIdentity.class);
  private final AvatarService avatars = mock(AvatarService.class);
  private final UserPreferencesService preferences = mock(UserPreferencesService.class);
  private final MockMvc mockMvc =
      MockMvcBuilders.standaloneSetup(new ProfileController(identity, avatars, preferences))
          .setControllerAdvice(new GlobalProblemDetailHandler())
          .build();

  @Test
  void includesPreferencesInProfileResponse() throws Exception {
    JWTClaimsSet claims =
        new JWTClaimsSet.Builder()
            .subject(SUBJECT)
            .claim("preferred_username", "alice")
            .claim("name", "Alice Example")
            .build();
    when(identity.requireIdentity(AUTH)).thenReturn(claims);
    when(identity.isAdmin(claims)).thenReturn(true);
    when(identity.isDev(claims)).thenReturn(true);
    when(avatars.currentAvatar(SUBJECT)).thenReturn("avatar-3");
    when(preferences.current(SUBJECT))
        .thenReturn(new UserPreferences("light", "comfy", "short", false, true, "es"));

    mockMvc
        .perform(get("/api/v1/manager/me").header("Authorization", AUTH))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.id").value(SUBJECT))
        .andExpect(jsonPath("$.username").value("alice"))
        .andExpect(jsonPath("$.name").value("Alice Example"))
        .andExpect(jsonPath("$.admin").value(true))
        .andExpect(jsonPath("$.dev").value(true))
        .andExpect(jsonPath("$.avatar").value("avatar-3"))
        .andExpect(jsonPath("$.preferences.theme").value("light"))
        .andExpect(jsonPath("$.preferences.density").value("comfy"))
        .andExpect(jsonPath("$.preferences.headerSize").value("short"))
        .andExpect(jsonPath("$.preferences.headerScrollShrink").value(false))
        .andExpect(jsonPath("$.preferences.sidebarCollapsed").value(true))
        .andExpect(jsonPath("$.preferences.language").value("es"));
  }

  @Test
  void returnsProblemDetailWhenUnauthorized() throws Exception {
    when(identity.requireIdentity(null))
        .thenThrow(
            new ApiException(
                HttpStatus.UNAUTHORIZED,
                "UNAUTHORIZED",
                "Missing or invalid bearer token",
                Map.of()));

    mockMvc
        .perform(get("/api/v1/manager/me"))
        .andExpect(status().isUnauthorized())
        .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
        .andExpect(jsonPath("$.type").value("urn:movierecord:error:unauthorized"))
        .andExpect(jsonPath("$.status").value(401))
        .andExpect(jsonPath("$.code").value("UNAUTHORIZED"))
        .andExpect(jsonPath("$.instance").value("/api/v1/manager/me"));
  }
}
