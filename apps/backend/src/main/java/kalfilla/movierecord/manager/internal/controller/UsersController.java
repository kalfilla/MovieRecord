package kalfilla.movierecord.manager.internal.controller;

import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import kalfilla.movierecord.manager.internal.repository.DirectoryUser;
import kalfilla.movierecord.manager.internal.service.ManagerIdentity;
import kalfilla.movierecord.manager.internal.service.ManagerUsersService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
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

@RestController
@RequestMapping("/api/v1/manager/users")
@RequiredArgsConstructor
public final class UsersController {
  private final ManagerIdentity identity;
  private final ManagerUsersService users;

  private static UserResponse toResponse(DirectoryUser user) {
    return new UserResponse(user.id(), user.username(), user.name(), user.enabled());
  }

  @SecurityRequirement(name = "oauth2")
  @Tag(name = "User administration")
  @ApiResponse(
      responseCode = "200",
      description = "Page of users",
      content = @Content(schema = @Schema(implementation = UsersResponse.class)))
  @ApiResponse(responseCode = "400", description = "Invalid pagination", content = @Content)
  @ApiResponse(
      responseCode = "401",
      description = "Missing or invalid access token",
      content = @Content)
  @ApiResponse(
      responseCode = "403",
      description = "User administration permission required",
      content = @Content)
  @ApiResponse(
      responseCode = "503",
      description = "Identity service unavailable",
      content = @Content)
  @GetMapping
  public UsersResponse list(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @RequestParam(defaultValue = "0") int page,
      @RequestParam(defaultValue = "20") int size) {
    identity.requireCatalogAdmin(auth);
    ManagerUsersService.UserPage result = users.list(page, size);
    List<UserResponse> content =
        result.content().stream().map(UsersController::toResponse).toList();
    return new UsersResponse(
        content,
        new PageInfo(result.number(), result.size(), result.totalElements(), result.totalPages()));
  }

  @SecurityRequirement(name = "oauth2")
  @Tag(name = "User administration")
  @ApiResponse(
      responseCode = "200",
      description = "User details",
      content = @Content(schema = @Schema(implementation = UserResponse.class)))
  @ApiResponse(responseCode = "400", description = "Invalid user ID", content = @Content)
  @ApiResponse(
      responseCode = "401",
      description = "Missing or invalid access token",
      content = @Content)
  @ApiResponse(
      responseCode = "403",
      description = "User administration permission required",
      content = @Content)
  @ApiResponse(responseCode = "404", description = "User not found", content = @Content)
  @ApiResponse(
      responseCode = "503",
      description = "Identity service unavailable",
      content = @Content)
  @GetMapping("/{id}")
  public UserResponse find(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @PathVariable String id) {
    identity.requireCatalogAdmin(auth);
    return toResponse(users.find(id));
  }

  @SecurityRequirement(name = "oauth2")
  @Tag(name = "User administration")
  @ApiResponse(responseCode = "201", description = "User created")
  @ApiResponse(responseCode = "400", description = "Invalid user data", content = @Content)
  @ApiResponse(
      responseCode = "401",
      description = "Missing or invalid access token",
      content = @Content)
  @ApiResponse(
      responseCode = "403",
      description = "User administration permission required",
      content = @Content)
  @ApiResponse(responseCode = "409", description = "Username already exists", content = @Content)
  @ApiResponse(
      responseCode = "503",
      description = "Identity service unavailable",
      content = @Content)
  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  public void create(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @RequestBody CreateUserRequest body) {
    identity.requireCatalogAdmin(auth);
    if (body == null) {
      users.create(null, null, null);
      return;
    }
    users.create(body.username(), body.name(), body.password());
  }

  @SecurityRequirement(name = "oauth2")
  @Tag(name = "User administration")
  @ApiResponse(responseCode = "200", description = "User updated")
  @ApiResponse(responseCode = "400", description = "Invalid user data", content = @Content)
  @ApiResponse(
      responseCode = "401",
      description = "Missing or invalid access token",
      content = @Content)
  @ApiResponse(
      responseCode = "403",
      description = "User administration permission required or protected account",
      content = @Content)
  @ApiResponse(responseCode = "404", description = "User not found", content = @Content)
  @ApiResponse(
      responseCode = "503",
      description = "Identity service unavailable",
      content = @Content)
  @PutMapping("/{id}")
  public void update(
      @RequestHeader(value = "Authorization", required = false) String auth,
      @PathVariable String id,
      @RequestBody UpdateUserRequest body) {
    identity.requireCatalogAdmin(auth);
    if (body == null) {
      users.update(id, null, null);
      return;
    }
    users.update(id, body.name(), body.enabled());
  }
}
