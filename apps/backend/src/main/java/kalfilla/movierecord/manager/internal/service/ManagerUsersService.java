package kalfilla.movierecord.manager.internal.service;

import java.util.List;
import java.util.Map;
import kalfilla.movierecord.manager.ManagerApiException;
import kalfilla.movierecord.manager.internal.repository.DirectoryUser;
import kalfilla.movierecord.manager.internal.repository.UsersDirectory;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

@RequiredArgsConstructor
public class ManagerUsersService {
  private static final String SERVICE_ACCOUNT_PREFIX = "service-account-";
  private static final String UUID_PATTERN = "[0-9a-fA-F-]{36}";
  private static final String USERNAME_PATTERN = "[A-Za-z0-9._-]{1,64}";

  private final UsersDirectory directory;

  public record UserPage(
      List<DirectoryUser> content, int number, int size, int totalElements, int totalPages) {}

  private static String requireValidId(String id) {
    if (id == null || !id.matches(UUID_PATTERN)) {
      throw new ManagerApiException(
          HttpStatus.BAD_REQUEST,
          "USER_ID_INVALID",
          "User id must be a valid UUID",
          Map.of("id", "Must be a valid UUID"));
    }
    return id;
  }

  public UserPage list(int page, int size) {
    if (page < 0 || size < 1 || size > 100 || page > 10_000) {
      throw new ManagerApiException(
          HttpStatus.BAD_REQUEST, "PAGINATION_INVALID", "Invalid pagination parameters", Map.of());
    }
    List<DirectoryUser> all =
        directory.listAllUsers().stream()
            .filter(
                user ->
                    user.username() != null && !user.username().startsWith(SERVICE_ACCOUNT_PREFIX))
            .toList();
    int total = all.size();
    int from = Math.min(page * size, total);
    List<DirectoryUser> content = List.copyOf(all.subList(from, Math.min(from + size, total)));
    int totalPages = (total + size - 1) / size;
    return new UserPage(content, page, size, total, totalPages);
  }

  public DirectoryUser find(String userId) {
    requireValidId(userId);
    DirectoryUser user =
        directory
            .findById(userId)
            .orElseThrow(
                () ->
                    new ManagerApiException(
                        HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User not found", Map.of()));
    if (user.username() == null || user.username().startsWith(SERVICE_ACCOUNT_PREFIX)) {
      throw new ManagerApiException(
          HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User not found", Map.of());
    }
    return user;
  }

  public void create(String username, String name, String password) {
    if (username == null
        || !username.matches(USERNAME_PATTERN)
        || name == null
        || name.isBlank()
        || name.length() > 100
        || password == null
        || password.isBlank()
        || password.length() > 256) {
      throw new ManagerApiException(
          HttpStatus.BAD_REQUEST, "USER_INVALID", "Invalid user creation payload", Map.of());
    }
    directory.create(username, name.trim(), password);
  }

  public void update(String userId, String name, Boolean enabled) {
    requireValidId(userId);
    if (name == null || name.isBlank() || name.length() > 100 || enabled == null) {
      throw new ManagerApiException(
          HttpStatus.BAD_REQUEST, "USER_INVALID", "Invalid user update payload", Map.of());
    }
    DirectoryUser user =
        directory
            .findById(userId)
            .orElseThrow(
                () ->
                    new ManagerApiException(
                        HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User not found", Map.of()));
    if (user.username() == null
        || user.username().startsWith(SERVICE_ACCOUNT_PREFIX)
        || directory.isProtectedUser(userId)) {
      throw new ManagerApiException(
          HttpStatus.FORBIDDEN,
          "USER_PROTECTED",
          "Protected or service-account users cannot be modified",
          Map.of());
    }
    directory.update(userId, name.trim(), enabled);
  }
}
