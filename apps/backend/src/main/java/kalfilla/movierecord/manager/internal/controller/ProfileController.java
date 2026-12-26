package kalfilla.movierecord.manager.internal.controller;

import com.nimbusds.jwt.JWTClaimsSet;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import kalfilla.movierecord.manager.internal.service.AvatarService;
import kalfilla.movierecord.manager.internal.service.ManagerIdentity;
import kalfilla.movierecord.manager.internal.service.UserPreferencesService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/manager")
@RequiredArgsConstructor
public final class ProfileController {
  private final ManagerIdentity identity;
  private final AvatarService avatars;
  private final UserPreferencesService preferences;

  @Tag(name = "Identity and profile")
  @GetMapping("/config")
  public ManagerIdentity.Config config() {
    return identity.config();
  }

  @SecurityRequirement(name = "oauth2")
  @Tag(name = "Identity and profile")
  @ApiResponse(
      responseCode = "200",
      description = "Authenticated profile",
      content = @Content(schema = @Schema(implementation = ProfileResponse.class)))
  @ApiResponse(
      responseCode = "401",
      description = "Missing or invalid access token",
      content = @Content)
  @GetMapping("/me")
  public ProfileResponse me(@RequestHeader(value = "Authorization", required = false) String auth) {
    JWTClaimsSet claims = identity.requireIdentity(auth);
    String username = String.valueOf(claims.getClaim("preferred_username"));
    Object rawName = claims.getClaim("name");
    String name = rawName == null ? username : String.valueOf(rawName);
    String subject = claims.getSubject();
    String avatar = avatars.currentAvatar(subject);
    PreferencesResponse userPreferences = PreferencesResponse.from(preferences.current(subject));
    return new ProfileResponse(
        subject,
        username,
        name,
        identity.isAdmin(claims),
        identity.isDev(claims),
        avatar,
        userPreferences);
  }
}
