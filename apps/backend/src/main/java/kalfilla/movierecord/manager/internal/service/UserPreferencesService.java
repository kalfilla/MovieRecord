package kalfilla.movierecord.manager.internal.service;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import kalfilla.movierecord.manager.internal.repository.UserPreferencesRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@Slf4j
@RequiredArgsConstructor
public class UserPreferencesService {
  private static final String INVALID_CODE = "PREFERENCES_INVALID";
  private static final String INVALID_DETAIL = "Invalid user preferences payload";

  private static final Set<String> ALLOWED_KEYS =
      Set.of(
          "theme",
          "density",
          "headerSize",
          "headerScrollShrink",
          "sidebarCollapsed",
          "language");
  private static final Set<String> ALLOWED_THEMES = Set.of("dark", "light", "system");
  private static final Set<String> ALLOWED_DENSITIES = Set.of("standard", "comfy", "compact");
  private static final Set<String> ALLOWED_HEADER_SIZES = Set.of("tall", "short");
  private static final Set<String> ALLOWED_LANGUAGES = Set.of("en", "es", "ca");

  private final UserPreferencesRepository repository;
  private final ObjectMapper objectMapper;

  public UserPreferences current(String subject) {
    Optional<String> stored = repository.findPreferencesJson(subject);
    if (stored.isEmpty() || stored.get().isBlank()) {
      return UserPreferences.DEFAULTS;
    }
    JsonNode tree;
    try {
      tree = objectMapper.readTree(stored.get());
    } catch (JacksonException ex) {
      log.warn("Stored user preferences JSON could not be parsed; falling back to defaults");
      return UserPreferences.DEFAULTS;
    }
    if (tree == null || !tree.isObject()) {
      log.warn("Stored user preferences JSON is not an object; falling back to defaults");
      return UserPreferences.DEFAULTS;
    }
    return mergeValidFields(UserPreferences.DEFAULTS, tree);
  }

  public UserPreferences update(String subject, JsonNode body) {
    if (body == null || !body.isObject()) {
      throw new ManagerApiException(
          HttpStatus.BAD_REQUEST,
          INVALID_CODE,
          INVALID_DETAIL,
          Map.of("body", "Expected a JSON object"));
    }

    Map<String, String> errors = new LinkedHashMap<>();
    for (Map.Entry<String, JsonNode> entry : body.properties()) {
      String key = entry.getKey();
      JsonNode value = entry.getValue();
      if (!ALLOWED_KEYS.contains(key)) {
        errors.put(key, "Unknown preference field");
        continue;
      }
      if (value == null || value.isNull()) {
        errors.put(key, "Must not be null");
        continue;
      }
      validateField(key, value, errors);
    }

    if (!errors.isEmpty()) {
      throw new ManagerApiException(HttpStatus.BAD_REQUEST, INVALID_CODE, INVALID_DETAIL, errors);
    }

    UserPreferences merged = mergeValidFields(current(subject), body);
    String json = objectMapper.writeValueAsString(merged);
    repository.upsertPreferencesJson(subject, json);
    return merged;
  }

  private static void validateField(String key, JsonNode value, Map<String, String> errors) {
    switch (key) {
      case "theme" -> {
        if (!value.isString() || !ALLOWED_THEMES.contains(value.asString())) {
          errors.put(key, "Allowed values: dark, light, system");
        }
      }
      case "density" -> {
        if (!value.isString() || !ALLOWED_DENSITIES.contains(value.asString())) {
          errors.put(key, "Allowed values: standard, comfy, compact");
        }
      }
      case "headerSize" -> {
        if (!value.isString() || !ALLOWED_HEADER_SIZES.contains(value.asString())) {
          errors.put(key, "Allowed values: tall, short");
        }
      }
      case "headerScrollShrink", "sidebarCollapsed" -> {
        if (!value.isBoolean()) {
          errors.put(key, "Expected a boolean value");
        }
      }
      case "language" -> {
        if (!value.isString() || !ALLOWED_LANGUAGES.contains(value.asString())) {
          errors.put(key, "Allowed values: en, es, ca");
        }
      }
      default -> errors.put(key, "Unknown preference field");
    }
  }

  private static UserPreferences mergeValidFields(UserPreferences base, JsonNode node) {
    String theme = readAllowedString(node, "theme", ALLOWED_THEMES, base.theme());
    String density = readAllowedString(node, "density", ALLOWED_DENSITIES, base.density());
    String headerSize =
        readAllowedString(node, "headerSize", ALLOWED_HEADER_SIZES, base.headerSize());
    boolean headerScrollShrink =
        readBoolean(node, "headerScrollShrink", base.headerScrollShrink());
    boolean sidebarCollapsed = readBoolean(node, "sidebarCollapsed", base.sidebarCollapsed());
    String language = readAllowedString(node, "language", ALLOWED_LANGUAGES, base.language());
    return new UserPreferences(
        theme, density, headerSize, headerScrollShrink, sidebarCollapsed, language);
  }

  private static String readAllowedString(
      JsonNode node, String field, Set<String> allowed, String fallback) {
    JsonNode value = node.get(field);
    if (value != null && value.isString()) {
      String text = value.asString();
      if (allowed.contains(text)) {
        return text;
      }
    }
    return fallback;
  }

  private static boolean readBoolean(JsonNode node, String field, boolean fallback) {
    JsonNode value = node.get(field);
    if (value != null && value.isBoolean()) {
      return value.asBoolean();
    }
    return fallback;
  }
}
