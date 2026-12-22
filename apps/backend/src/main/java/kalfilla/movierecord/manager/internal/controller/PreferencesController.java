package kalfilla.movierecord.manager.internal.controller;

import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import kalfilla.movierecord.manager.internal.service.ManagerIdentity;
import kalfilla.movierecord.manager.internal.service.UserPreferencesService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.JsonNode;

@RestController
@RequestMapping("/api/v1/manager")
@RequiredArgsConstructor
public final class PreferencesController {
  private final ManagerIdentity identity;
  private final UserPreferencesService preferences;

  @SecurityRequirement(name = "oauth2")
  @Tag(name = "Identity and profile")
  @ApiResponse(
      responseCode = "200",
      description = "Current UI preferences",
      content = @Content(schema = @Schema(implementation = PreferencesResponse.class)))
  @ApiResponse(
      responseCode = "401",
      description = "Missing or invalid access token",
      content =
          @Content(
              mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE,
              schema = @Schema(implementation = ProblemDetail.class)))
  @GetMapping("/me/preferences")
  public PreferencesResponse get(
      @RequestHeader(value = "Authorization", required = false) String auth) {
    String subject = identity.requireIdentity(auth).getSubject();
    return PreferencesResponse.from(preferences.current(subject));
  }

  @SecurityRequirement(name = "oauth2")
  @Tag(name = "Identity and profile")
  @io.swagger.v3.oas.annotations.parameters.RequestBody(
      required = true,
      description = "Full or partial UI preferences object",
      content = @Content(schema = @Schema(implementation = PreferencesResponse.class)))
  @ApiResponse(
      responseCode = "200",
      description = "Updated UI preferences",
      content = @Content(schema = @Schema(implementation = PreferencesResponse.class)))
  @ApiResponse(
      responseCode = "400",
      description = "Invalid preferences payload",
      content =
          @Content(
              mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE,
              schema = @Schema(implementation = ProblemDetail.class)))
  @ApiResponse(
      responseCode = "401",
      description = "Missing or invalid access token",
      content =
          @Content(
              mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE,
              schema = @Schema(implementation = ProblemDetail.class)))
  @PutMapping("/me/preferences")
  public PreferencesResponse update(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @RequestBody(required = false) JsonNode body) {
    String subject = identity.requireIdentity(auth).getSubject();
    return PreferencesResponse.from(preferences.update(subject, body));
  }
}
