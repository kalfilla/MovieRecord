package kalfilla.movierecord.viewer.internal.controller;

import io.swagger.v3.oas.annotations.Operation;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import kalfilla.movierecord.security.ApiException;
import kalfilla.movierecord.security.IdentityVerifier;
import kalfilla.movierecord.viewer.internal.service.ViewerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/viewer/profiles")
@RequiredArgsConstructor
public class ViewerProfilesController {
  private final IdentityVerifier identity;
  private final ViewerService service;

  public record ViewerProfileResponse(
      UUID id, String displayName, String avatar, boolean kidsMode, boolean pinProtected) {}

  public record CreateViewerProfileRequest(
      String displayName, String avatar, boolean kidsMode, String pin) {}

  public record VerifyPinRequest(String pin) {}

  public record PinVerificationResponse(
      UUID profileId, boolean verified, int failedAttempts, Instant lockedUntil) {}

  @Operation(summary = "List viewer profiles visible to the authenticated user")
  @GetMapping
  public List<ViewerProfileResponse> viewerProfiles(
      @RequestHeader(value = "Authorization", required = false) String auth) {
    var claims = identity.requireIdentity(auth);
    return service.viewerProfiles(claims.getSubject(), identity.isAdmin(claims)).stream()
        .map(
            p ->
                new ViewerProfileResponse(
                    p.id(), p.displayName(), p.avatar(), p.kidsMode(), p.pinProtected()))
        .toList();
  }

  @Operation(summary = "Create a viewer profile owned by the authenticated user")
  @PostMapping
  public ResponseEntity<ViewerProfileResponse> createViewerProfile(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @RequestBody(required = false) CreateViewerProfileRequest request) {
    var claims = identity.requireIdentity(auth);
    if (request == null) {
      throw new ApiException(
          HttpStatus.BAD_REQUEST,
          "INVALID_VIEWER_PROFILE",
          "Viewer profile request body must not be null",
          Map.of());
    }
    var p =
        service.createViewerProfile(
            claims.getSubject(),
            request.displayName(),
            request.avatar(),
            request.kidsMode(),
            request.pin());
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(
            new ViewerProfileResponse(
                p.id(), p.displayName(), p.avatar(), p.kidsMode(), p.pinProtected()));
  }

  @Operation(summary = "Verify a viewer profile PIN with lockout enforcement")
  @PostMapping("/{id}/verify-pin")
  public PinVerificationResponse verifyViewerProfilePin(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @PathVariable UUID id,
      @RequestBody(required = false) VerifyPinRequest request) {
    var claims = identity.requireIdentity(auth);
    String pin = request == null ? null : request.pin();
    var result =
        service.verifyViewerProfilePin(id, claims.getSubject(), identity.isAdmin(claims), pin);
    return new PinVerificationResponse(
        result.profileId(), result.verified(), result.failedAttempts(), result.lockedUntil());
  }
}
