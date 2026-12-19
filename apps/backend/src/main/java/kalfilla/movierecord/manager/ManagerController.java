package kalfilla.movierecord.manager;

import com.nimbusds.jwt.JWTClaimsSet;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import javax.imageio.ImageIO;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/manager")
final class ManagerController {
  private final ManagerIdentity identity;
  private final JdbcTemplate db;
  private final ManagerUsers users;

  ManagerController(ManagerIdentity identity, JdbcTemplate db, ManagerUsers users) {
    this.identity = identity;
    this.db = db;
    this.users = users;
  }

  @Tag(name = "Identity and profile")
  @GetMapping("/config")
  ManagerIdentity.Config config() {
    return identity.config();
  }

  @SecurityRequirement(name = "oauth2")
  @Tag(name = "Identity and profile")
  @ApiResponse(responseCode = "200", description = "Authenticated profile", content = @Content(schema = @Schema(implementation = ProfileResponse.class)))
  @ApiResponse(responseCode = "401", description = "Missing or invalid access token", content = @Content)
  @GetMapping("/me")
  Map<String, Object> me(@RequestHeader(value = "Authorization", required = false) String auth) {
    JWTClaimsSet c = identity.requireIdentity(auth);
    String username = String.valueOf(c.getClaim("preferred_username"));
    Object name = c.getClaim("name");
    String avatar = db.query(
        "SELECT avatar FROM manager_avatar WHERE subject=?",
        rs -> rs.next() ? rs.getString(1) : "avatar-1",
        c.getSubject());
    return Map.of(
        "id",
        c.getSubject(),
        "username",
        username,
        "name",
        name == null ? username : name,
        "admin",
        identity.isAdmin(c),
        "avatar",
        avatar);
  }

  record ProfileResponse(String id, String username, String name, boolean admin, String avatar) {
  }

  record UserResponse(String id, String username, String name, boolean enabled) {
  }

  record PageInfo(int number, int size, int totalElements, int totalPages) {
  }

  record UsersResponse(List<UserResponse> content, PageInfo page) {
  }

  record Avatar(String avatar) {
  }

  @Tag(name = "Avatars")
  @GetMapping("/avatars")
  List<String> avatars() {
    return List.of("avatar-1", "avatar-2", "avatar-3", "avatar-4", "avatar-5", "avatar-6");
  }

  @SecurityRequirement(name = "oauth2")
  @Tag(name = "Avatars")
  @PutMapping("/me/avatar")
  void avatar(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @RequestBody Avatar body) {
    String subject = identity.requireIdentity(auth).getSubject();
    if (body.avatar() == null
        || !avatars().contains(body.avatar()) && !body.avatar().equals("custom"))
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
    if (body.avatar().equals("custom")
        && db.query(
            "SELECT image FROM manager_avatar WHERE subject=?",
            rs -> !rs.next() || rs.getBytes(1) == null,
            subject))
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
    db.update(
        "INSERT INTO manager_avatar(subject, avatar) VALUES (?, ?) ON CONFLICT(subject) DO UPDATE"
            + " SET avatar=EXCLUDED.avatar",
        subject,
        body.avatar());
  }

  @SecurityRequirement(name = "oauth2")
  @Tag(name = "Avatars")
  @GetMapping(value = "/me/avatar/image", produces = MediaType.IMAGE_PNG_VALUE)
  ResponseEntity<byte[]> image(
      @RequestHeader(value = "Authorization", required = false) String auth) {
    String subject = identity.requireIdentity(auth).getSubject();
    byte[] image = db.query(
        "SELECT image FROM manager_avatar WHERE subject=?",
        rs -> rs.next() ? rs.getBytes(1) : null,
        subject);
    if (image == null)
      throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    return ResponseEntity.ok()
        .header("Cache-Control", "private, no-store")
        .contentType(MediaType.IMAGE_PNG)
        .body(image);
  }

  @SecurityRequirement(name = "oauth2")
  @Tag(name = "Avatars")
  @PutMapping(value = "/me/avatar/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
  void upload(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @RequestParam("file") MultipartFile file) {
    String subject = identity.requireIdentity(auth).getSubject();
    if (file.isEmpty()
        || file.getSize() > 2097152
        || !("image/png".equals(file.getContentType())
            || "image/jpeg".equals(file.getContentType())))
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
    byte[] normalized;
    try {
      byte[] bytes = file.getBytes();
      boolean png = bytes.length > 8
          && bytes[0] == (byte) 0x89
          && bytes[1] == 0x50
          && bytes[2] == 0x4e
          && bytes[3] == 0x47;
      boolean jpeg = bytes.length > 3
          && bytes[0] == (byte) 0xff
          && bytes[1] == (byte) 0xd8
          && bytes[2] == (byte) 0xff;
      if (!(png && "image/png".equals(file.getContentType())
          || jpeg && "image/jpeg".equals(file.getContentType())))
        throw new IllegalArgumentException();
      try (var stream = ImageIO.createImageInputStream(new ByteArrayInputStream(bytes))) {
        var readers = ImageIO.getImageReaders(stream);
        if (!readers.hasNext())
          throw new IllegalArgumentException();
        var reader = readers.next();
        try {
          reader.setInput(stream, true, true);
          int w = reader.getWidth(0), h = reader.getHeight(0);
          if (w < 1 || h < 1 || w > 2048 || h > 2048)
            throw new IllegalArgumentException();
          BufferedImage source = reader.read(0);
          BufferedImage out = new BufferedImage(256, 256, BufferedImage.TYPE_INT_RGB);
          Graphics2D g = out.createGraphics();
          int side = Math.min(w, h), x = (w - side) / 2, y = (h - side) / 2;
          g.drawImage(source, 0, 0, 256, 256, x, y, x + side, y + side, null);
          g.dispose();
          ByteArrayOutputStream result = new ByteArrayOutputStream();
          if (!ImageIO.write(out, "png", result))
            throw new IllegalArgumentException();
          normalized = result.toByteArray();
        } finally {
          reader.dispose();
        }
      }
    } catch (IOException | IllegalArgumentException ex) {
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
    }
    db.update(
        "INSERT INTO manager_avatar(subject, avatar, image) VALUES (?, 'custom', ?) ON"
            + " CONFLICT(subject) DO UPDATE SET avatar='custom', image=EXCLUDED.image",
        subject,
        normalized);
  }

  @SecurityRequirement(name = "oauth2")
  @Tag(name = "Avatars")
  @DeleteMapping("/me/avatar/image")
  void delete(@RequestHeader(value = "Authorization", required = false) String auth) {
    String subject = identity.requireIdentity(auth).getSubject();
    db.update(
        "UPDATE manager_avatar SET image=NULL, avatar=CASE WHEN avatar='custom' THEN 'avatar-1'"
            + " ELSE avatar END WHERE subject=?",
        subject);
  }

  @SecurityRequirement(name = "oauth2")
  @Tag(name = "User administration")
  @ApiResponse(responseCode = "200", description = "Page of users", content = @Content(schema = @Schema(implementation = UsersResponse.class)))
  @ApiResponse(responseCode = "400", description = "Invalid pagination", content = @Content)
  @ApiResponse(responseCode = "401", description = "Missing or invalid access token", content = @Content)
  @ApiResponse(responseCode = "403", description = "User administration permission required", content = @Content)
  @ApiResponse(responseCode = "503", description = "Identity service unavailable", content = @Content)
  @GetMapping("/users")
  Map<String, Object> users(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "20") int size) {
    identity.requireCatalogAdmin(auth);
    return users.list(page, size);
  }

  @SecurityRequirement(name = "oauth2")
  @Tag(name = "User administration")
  @ApiResponse(responseCode = "200", description = "User details", content = @Content(schema = @Schema(implementation = UserResponse.class)))
  @ApiResponse(responseCode = "400", description = "Invalid user ID", content = @Content)
  @ApiResponse(responseCode = "401", description = "Missing or invalid access token", content = @Content)
  @ApiResponse(responseCode = "403", description = "User administration permission required", content = @Content)
  @ApiResponse(responseCode = "404", description = "User not found", content = @Content)
  @ApiResponse(responseCode = "503", description = "Identity service unavailable", content = @Content)
  @GetMapping("/users/{id}")
  Map<String, Object> user(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @PathVariable String id) {
    identity.requireCatalogAdmin(auth);
    return users.find(id);
  }

  @SecurityRequirement(name = "oauth2")
  @Tag(name = "User administration")
  @ApiResponse(responseCode = "201", description = "User created")
  @ApiResponse(responseCode = "400", description = "Invalid user data", content = @Content)
  @ApiResponse(responseCode = "401", description = "Missing or invalid access token", content = @Content)
  @ApiResponse(responseCode = "403", description = "User administration permission required", content = @Content)
  @ApiResponse(responseCode = "409", description = "Username already exists", content = @Content)
  @ApiResponse(responseCode = "503", description = "Identity service unavailable", content = @Content)
  @PostMapping("/users")
  @ResponseStatus(HttpStatus.CREATED)
  void create(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @RequestBody ManagerUsers.Create body) {
    identity.requireCatalogAdmin(auth);
    users.create(body);
  }

  @SecurityRequirement(name = "oauth2")
  @Tag(name = "User administration")
  @ApiResponse(responseCode = "200", description = "User updated")
  @ApiResponse(responseCode = "400", description = "Invalid user data", content = @Content)
  @ApiResponse(responseCode = "401", description = "Missing or invalid access token", content = @Content)
  @ApiResponse(responseCode = "403", description = "User administration permission required or protected account", content = @Content)
  @ApiResponse(responseCode = "404", description = "User not found", content = @Content)
  @ApiResponse(responseCode = "503", description = "Identity service unavailable", content = @Content)
  @PutMapping("/users/{id}")
  void update(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @PathVariable String id,
      @RequestBody ManagerUsers.Update body) {
    identity.requireCatalogAdmin(auth);
    users.update(id, body);
  }
}
