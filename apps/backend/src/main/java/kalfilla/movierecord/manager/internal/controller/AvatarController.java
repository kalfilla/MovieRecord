package kalfilla.movierecord.manager.internal.controller;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import kalfilla.movierecord.manager.internal.service.AvatarService;
import kalfilla.movierecord.manager.internal.service.ManagerIdentity;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/manager")
@RequiredArgsConstructor
public final class AvatarController {
  private final ManagerIdentity identity;
  private final AvatarService avatars;

  @Tag(name = "Avatars")
  @GetMapping("/avatars")
  public List<String> avatars() {
    return avatars.presets();
  }

  @SecurityRequirement(name = "oauth2")
  @Tag(name = "Avatars")
  @PutMapping("/me/avatar")
  public void select(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @RequestBody AvatarRequest body) {
    String subject = identity.requireIdentity(auth).getSubject();
    avatars.selectAvatar(subject, body.avatar());
  }

  @SecurityRequirement(name = "oauth2")
  @Tag(name = "Avatars")
  @GetMapping(value = "/me/avatar/image", produces = MediaType.IMAGE_PNG_VALUE)
  public ResponseEntity<byte[]> image(
      @RequestHeader(value = "Authorization", required = false) String auth) {
    String subject = identity.requireIdentity(auth).getSubject();
    return ResponseEntity.ok()
        .header("Cache-Control", "private, no-store")
        .header("X-Content-Type-Options", "nosniff")
        .contentType(MediaType.IMAGE_PNG)
        .body(avatars.imageBytes(subject));
  }

  @SecurityRequirement(name = "oauth2")
  @Tag(name = "Avatars")
  @PutMapping(value = "/me/avatar/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  public void upload(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @RequestParam("file") MultipartFile file) {
    String subject = identity.requireIdentity(auth).getSubject();
    avatars.uploadImage(subject, file);
  }

  @SecurityRequirement(name = "oauth2")
  @Tag(name = "Avatars")
  @DeleteMapping("/me/avatar/image")
  public void delete(@RequestHeader(value = "Authorization", required = false) String auth) {
    String subject = identity.requireIdentity(auth).getSubject();
    avatars.deleteImage(subject);
  }
}
