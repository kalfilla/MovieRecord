package kalfilla.movierecord.manager.internal.controller;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.nimbusds.jwt.JWTClaimsSet;
import java.util.Map;
import java.util.Optional;
import kalfilla.movierecord.manager.internal.repository.UserPreferencesRepository;
import kalfilla.movierecord.manager.internal.service.ManagerIdentity;
import kalfilla.movierecord.manager.internal.service.UserPreferencesService;
import kalfilla.movierecord.security.ApiException;
import kalfilla.movierecord.security.GlobalProblemDetailHandler;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import tools.jackson.databind.ObjectMapper;

class PreferencesControllerTest {
  private static final String AUTH = "Bearer synthetic-token";
  private static final String SUBJECT = "subject-1";

  private final ManagerIdentity identity = mock(ManagerIdentity.class);
  private final UserPreferencesRepository repository = mock(UserPreferencesRepository.class);
  private final UserPreferencesService service =
      new UserPreferencesService(repository, new ObjectMapper());
  private final MockMvc mockMvc =
      MockMvcBuilders.standaloneSetup(new PreferencesController(identity, service))
          .setControllerAdvice(new GlobalProblemDetailHandler())
          .build();

  private void mockAuthenticated() {
    when(identity.requireIdentity(AUTH))
        .thenReturn(new JWTClaimsSet.Builder().subject(SUBJECT).build());
  }

  @Test
  void getsCurrentPreferences() throws Exception {
    mockAuthenticated();
    when(repository.findPreferencesJson(SUBJECT))
        .thenReturn(Optional.of("{\"theme\":\"light\",\"density\":\"compact\"}"));

    mockMvc
        .perform(get("/api/v1/manager/me/preferences").header("Authorization", AUTH))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.theme").value("light"))
        .andExpect(jsonPath("$.density").value("compact"))
        .andExpect(jsonPath("$.headerSize").value("tall"))
        .andExpect(jsonPath("$.headerScrollShrink").value(true))
        .andExpect(jsonPath("$.sidebarCollapsed").value(false))
        .andExpect(jsonPath("$.language").value("en"));
  }

  @Test
  void updatesPreferences() throws Exception {
    mockAuthenticated();
    when(repository.mergePreferencesJson(eq(SUBJECT), anyString()))
        .thenAnswer(inv -> Optional.of(inv.getArgument(1, String.class)));

    mockMvc
        .perform(
            put("/api/v1/manager/me/preferences")
                .header("Authorization", AUTH)
                .contentType(MediaType.APPLICATION_JSON)
                .content(
                    """
                    {"theme":"system","headerSize":"short","sidebarCollapsed":true,"language":"ca"}
                    """))
        .andExpect(status().isOk())
        .andExpect(jsonPath("$.theme").value("system"))
        .andExpect(jsonPath("$.density").value("standard"))
        .andExpect(jsonPath("$.headerSize").value("short"))
        .andExpect(jsonPath("$.headerScrollShrink").value(true))
        .andExpect(jsonPath("$.sidebarCollapsed").value(true))
        .andExpect(jsonPath("$.language").value("ca"));
  }

  @Test
  void returnsProblemDetailForInvalidPreferences() throws Exception {
    mockAuthenticated();

    mockMvc
        .perform(
            put("/api/v1/manager/me/preferences")
                .header("Authorization", AUTH)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"theme\":\"../invalid\",\"unknown\":true,\"language\":null}"))
        .andExpect(status().isBadRequest())
        .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
        .andExpect(jsonPath("$.type").value("urn:movierecord:error:preferences-invalid"))
        .andExpect(jsonPath("$.title").value("Bad Request"))
        .andExpect(jsonPath("$.status").value(400))
        .andExpect(jsonPath("$.detail").value("Invalid user preferences payload"))
        .andExpect(jsonPath("$.instance").value("/api/v1/manager/me/preferences"))
        .andExpect(jsonPath("$.code").value("PREFERENCES_INVALID"))
        .andExpect(
            jsonPath("$.errors.theme")
                .value("Expected a safe lowercase identifier (1-64 chars: a-z, 0-9, -, _)"))
        .andExpect(jsonPath("$.errors.unknown").value("Unknown preference field"))
        .andExpect(jsonPath("$.errors.language").value("Must not be null"));
  }

  @Test
  void returnsProblemDetailForMalformedJson() throws Exception {
    mockAuthenticated();

    mockMvc
        .perform(
            put("/api/v1/manager/me/preferences")
                .header("Authorization", AUTH)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{broken"))
        .andExpect(status().isBadRequest())
        .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
        .andExpect(jsonPath("$.type").value("urn:movierecord:error:invalid-json"))
        .andExpect(jsonPath("$.status").value(400))
        .andExpect(jsonPath("$.code").value("INVALID_JSON"))
        .andExpect(jsonPath("$.detail").value("Malformed JSON request body"))
        .andExpect(jsonPath("$.instance").value("/api/v1/manager/me/preferences"));
  }

  @Test
  void returnsProblemDetailForUnauthorizedRequests() throws Exception {
    when(identity.requireIdentity(null))
        .thenThrow(
            new ApiException(
                HttpStatus.UNAUTHORIZED,
                "UNAUTHORIZED",
                "Missing or invalid bearer token",
                Map.of()));

    mockMvc
        .perform(get("/api/v1/manager/me/preferences"))
        .andExpect(status().isUnauthorized())
        .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON))
        .andExpect(jsonPath("$.type").value("urn:movierecord:error:unauthorized"))
        .andExpect(jsonPath("$.title").value("Unauthorized"))
        .andExpect(jsonPath("$.status").value(401))
        .andExpect(jsonPath("$.code").value("UNAUTHORIZED"))
        .andExpect(jsonPath("$.instance").value("/api/v1/manager/me/preferences"));
  }
}
