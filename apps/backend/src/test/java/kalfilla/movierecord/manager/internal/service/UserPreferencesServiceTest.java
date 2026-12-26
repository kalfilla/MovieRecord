package kalfilla.movierecord.manager.internal.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Map;
import java.util.Optional;
import kalfilla.movierecord.manager.ManagerApiException;
import kalfilla.movierecord.manager.internal.repository.UserPreferencesRepository;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.http.HttpStatus;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

class UserPreferencesServiceTest {
  private static final String SUBJECT = "subject-1";

  private final UserPreferencesRepository repository = mock(UserPreferencesRepository.class);
  private final ObjectMapper objectMapper = new ObjectMapper();
  private final UserPreferencesService service =
      new UserPreferencesService(repository, objectMapper);

  @Test
  void returnsDefaultsWhenNoRowExists() {
    when(repository.findPreferencesJson(SUBJECT)).thenReturn(Optional.empty());
    assertEquals(UserPreferences.DEFAULTS, service.current(SUBJECT));
  }

  @Test
  void mergesValidPartialStoredJsonOverDefaults() {
    when(repository.findPreferencesJson(SUBJECT))
        .thenReturn(Optional.of("{\"theme\":\"light\",\"language\":\"ca\"}"));
    assertEquals(
        new UserPreferences("light", "standard", "tall", true, false, "ca"),
        service.current(SUBJECT));
  }

  @Test
  void fallsBackToDefaultsOnCorruptOrNonObjectStoredJson() {
    when(repository.findPreferencesJson(SUBJECT)).thenReturn(Optional.of("{not-valid-json"));
    assertEquals(UserPreferences.DEFAULTS, service.current(SUBJECT));

    when(repository.findPreferencesJson(SUBJECT)).thenReturn(Optional.of("[\"array\"]"));
    assertEquals(UserPreferences.DEFAULTS, service.current(SUBJECT));
  }

  @Test
  void acceptsCustomMasterIdentifiersWhenReading() {
    when(repository.findPreferencesJson(SUBJECT))
        .thenReturn(
            Optional.of(
                "{\"theme\":\"light-atelier\",\"density\":\"spacious\",\"headerScrollShrink\":\"yes\",\"language\":\"es\"}"));
    assertEquals(
        new UserPreferences("light-atelier", "spacious", "tall", true, false, "es"),
        service.current(SUBJECT));
  }

  @Test
  void rejectsUnsafePreferenceIdentifiers() {
    JsonNode body = objectMapper.readTree("{\"theme\":\"../evil\"}");
    ManagerApiException ex =
        assertThrows(ManagerApiException.class, () -> service.update(SUBJECT, body));
    assertEquals(HttpStatus.BAD_REQUEST, ex.status());
    verify(repository, never()).mergePreferencesJson(anyString(), anyString());
  }

  @Test
  void updatesFullPayloadAndPersistsCanonicalJson() {
    JsonNode body =
        objectMapper.readTree(
            """
            {
              "theme": "system",
              "density": "compact",
              "headerSize": "short",
              "headerScrollShrink": false,
              "sidebarCollapsed": true,
              "language": "es"
            }
            """);
    when(repository.mergePreferencesJson(eq(SUBJECT), anyString()))
        .thenAnswer(inv -> Optional.of(inv.getArgument(1, String.class)));

    UserPreferences updated = service.update(SUBJECT, body);
    UserPreferences expected = new UserPreferences("system", "compact", "short", false, true, "es");
    assertEquals(expected, updated);

    ArgumentCaptor<String> jsonCaptor = ArgumentCaptor.forClass(String.class);
    verify(repository).mergePreferencesJson(eq(SUBJECT), jsonCaptor.capture());
    JsonNode persisted = objectMapper.readTree(jsonCaptor.getValue());
    assertEquals("system", persisted.get("theme").asString());
    assertEquals("compact", persisted.get("density").asString());
    assertEquals("short", persisted.get("headerSize").asString());
    assertEquals(false, persisted.get("headerScrollShrink").asBoolean());
    assertEquals(true, persisted.get("sidebarCollapsed").asBoolean());
    assertEquals("es", persisted.get("language").asString());
    assertEquals(6, persisted.size());
  }

  @Test
  void updatesPartialPayloadAtomicallyViaRepositoryPatchMerge() {
    when(repository.mergePreferencesJson(eq(SUBJECT), anyString()))
        .thenReturn(
            Optional.of(
                """
                {
                  "theme": "light",
                  "density": "comfy",
                  "headerSize": "short",
                  "headerScrollShrink": false,
                  "sidebarCollapsed": true,
                  "language": "en"
                }
                """));

    JsonNode patch = objectMapper.readTree("{\"sidebarCollapsed\":true,\"language\":\"en\"}");
    UserPreferences updated = service.update(SUBJECT, patch);
    assertEquals(new UserPreferences("light", "comfy", "short", false, true, "en"), updated);

    ArgumentCaptor<String> patchCaptor = ArgumentCaptor.forClass(String.class);
    verify(repository).mergePreferencesJson(eq(SUBJECT), patchCaptor.capture());
    JsonNode sentPatch = objectMapper.readTree(patchCaptor.getValue());
    assertEquals(2, sentPatch.size());
    assertEquals(true, sentPatch.get("sidebarCollapsed").asBoolean());
    assertEquals("en", sentPatch.get("language").asString());
    verify(repository, never()).findPreferencesJson(anyString());
  }

  @Test
  void rejectsNullOrNonObjectBody() {
    ManagerApiException nullEx =
        assertThrows(ManagerApiException.class, () -> service.update(SUBJECT, null));
    assertEquals(HttpStatus.BAD_REQUEST, nullEx.status());
    assertEquals("PREFERENCES_INVALID", nullEx.code());
    assertEquals(Map.of("body", "Expected a JSON object"), nullEx.errors());

    JsonNode arrayNode = objectMapper.readTree("[1, 2, 3]");
    ManagerApiException arrayEx =
        assertThrows(ManagerApiException.class, () -> service.update(SUBJECT, arrayNode));
    assertEquals(HttpStatus.BAD_REQUEST, arrayEx.status());
    assertEquals("PREFERENCES_INVALID", arrayEx.code());
    assertEquals(Map.of("body", "Expected a JSON object"), arrayEx.errors());

    verify(repository, never()).mergePreferencesJson(anyString(), anyString());
  }

  @Test
  void rejectsUnknownKeysExplicitNullsAndUnsafeIdentifiersOrTypes() {
    JsonNode invalid =
        objectMapper.readTree(
            """
            {
              "extraField": "nope",
              "theme": "BAD THEME!",
              "density": null,
              "headerSize": "../huge",
              "headerScrollShrink": "true",
              "sidebarCollapsed": 1,
              "language": "ES_UPPER"
            }
            """);

    ManagerApiException ex =
        assertThrows(ManagerApiException.class, () -> service.update(SUBJECT, invalid));
    assertEquals(HttpStatus.BAD_REQUEST, ex.status());
    assertEquals("PREFERENCES_INVALID", ex.code());
    assertEquals("Invalid user preferences payload", ex.detail());
    String safeError = "Expected a safe lowercase identifier (1-64 chars: a-z, 0-9, -, _)";
    assertEquals(
        Map.of(
            "extraField", "Unknown preference field",
            "theme", safeError,
            "density", "Must not be null",
            "headerSize", safeError,
            "headerScrollShrink", "Expected a boolean value",
            "sidebarCollapsed", "Expected a boolean value",
            "language", safeError),
        ex.errors());
    verify(repository, never()).mergePreferencesJson(anyString(), anyString());
  }
}
