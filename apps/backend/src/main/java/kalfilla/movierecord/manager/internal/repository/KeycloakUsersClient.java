package kalfilla.movierecord.manager.internal.repository;

import jakarta.ws.rs.NotFoundException;
import jakarta.ws.rs.core.Response;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import kalfilla.movierecord.manager.ManagerApiException;
import kalfilla.movierecord.manager.internal.config.ManagerProperties;
import lombok.extern.slf4j.Slf4j;
import org.keycloak.OAuth2Constants;
import org.keycloak.admin.client.Keycloak;
import org.keycloak.admin.client.KeycloakBuilder;
import org.keycloak.admin.client.resource.UserResource;
import org.keycloak.admin.client.resource.UsersResource;
import org.keycloak.representations.idm.CredentialRepresentation;
import org.keycloak.representations.idm.RoleRepresentation;
import org.keycloak.representations.idm.UserRepresentation;
import org.springframework.http.HttpStatus;

@Slf4j
public class KeycloakUsersClient implements UsersDirectory, AutoCloseable {
  private static final String SERVICE_ACCOUNT_PREFIX = "service-account-";
  private static final String PROTECTED_ROLE = "movierecord-user-admin";
  private static final int BATCH_SIZE = 100;
  private static final int MAX_OFFSET = 10_000;

  private final Keycloak keycloak;
  private final String realm;

  public KeycloakUsersClient(ManagerProperties properties) {
    this.realm = properties.realm();
    this.keycloak =
        KeycloakBuilder.builder()
            .serverUrl(properties.adminUrl())
            .realm(realm)
            .grantType(OAuth2Constants.CLIENT_CREDENTIALS)
            .clientId(properties.adminClient())
            .clientSecret(properties.adminSecret())
            .build();
  }

  private UsersResource usersResource() {
    return keycloak.realm(realm).users();
  }

  private static DirectoryUser toDirectoryUser(UserRepresentation user) {
    String first = user.getFirstName() == null ? "" : user.getFirstName();
    return new DirectoryUser(
        user.getId(), user.getUsername(), first, Boolean.TRUE.equals(user.isEnabled()));
  }

  @Override
  public List<DirectoryUser> listAllUsers() {
    try {
      UsersResource users = usersResource();
      List<DirectoryUser> all = new ArrayList<>();
      for (int first = 0; first < MAX_OFFSET; first += BATCH_SIZE) {
        List<UserRepresentation> batch = users.list(first, BATCH_SIZE);
        if (batch == null) {
          throw new IllegalStateException("Keycloak returned null user batch");
        }
        for (UserRepresentation user : batch) {
          String username = user.getUsername();
          if (username != null && !username.startsWith(SERVICE_ACCOUNT_PREFIX)) {
            all.add(toDirectoryUser(user));
          }
        }
        if (batch.size() < BATCH_SIZE) {
          break;
        }
        if (first == MAX_OFFSET - BATCH_SIZE) {
          throw new IllegalStateException("User directory exceeds scan limit");
        }
      }
      return all;
    } catch (Exception ex) {
      log.warn("Keycloak list users failed: {}", ex.getClass().getSimpleName());
      throw new ManagerApiException(
          HttpStatus.SERVICE_UNAVAILABLE,
          "KEYCLOAK_UNAVAILABLE",
          "Identity directory is unavailable",
          Map.of());
    }
  }

  @Override
  public Optional<DirectoryUser> findById(String userId) {
    try {
      UserRepresentation user = usersResource().get(userId).toRepresentation();
      if (user == null || user.getUsername() == null) {
        return Optional.empty();
      }
      return Optional.of(toDirectoryUser(user));
    } catch (NotFoundException ex) {
      return Optional.empty();
    } catch (Exception ex) {
      log.warn("Keycloak get user failed: {}", ex.getClass().getSimpleName());
      throw new ManagerApiException(
          HttpStatus.SERVICE_UNAVAILABLE,
          "KEYCLOAK_UNAVAILABLE",
          "Identity directory is unavailable",
          Map.of());
    }
  }

  @Override
  public boolean isProtectedUser(String userId) {
    try {
      List<RoleRepresentation> roles =
          usersResource().get(userId).roles().realmLevel().listEffective();
      return roles != null
          && roles.stream().anyMatch(role -> PROTECTED_ROLE.equals(role.getName()));
    } catch (Exception ex) {
      log.warn("Keycloak role check failed: {}", ex.getClass().getSimpleName());
      throw new ManagerApiException(
          HttpStatus.SERVICE_UNAVAILABLE,
          "KEYCLOAK_UNAVAILABLE",
          "Identity directory is unavailable",
          Map.of());
    }
  }

  @Override
  public void create(String username, String name, String password) {
    CredentialRepresentation credential = new CredentialRepresentation();
    credential.setType(CredentialRepresentation.PASSWORD);
    credential.setValue(password);
    credential.setTemporary(false);

    UserRepresentation user = new UserRepresentation();
    user.setUsername(username);
    user.setFirstName(name);
    user.setEnabled(true);
    user.setCredentials(List.of(credential));

    try (Response response = usersResource().create(user)) {
      int status = response.getStatus();
      if (status == HttpStatus.CONFLICT.value()) {
        throw new ManagerApiException(
            HttpStatus.CONFLICT,
            "USER_CONFLICT",
            "A user with that username already exists",
            Map.of());
      }
      if (status < 200 || status >= 300) {
        log.warn("Keycloak create user returned status {}", status);
        throw new ManagerApiException(
            HttpStatus.SERVICE_UNAVAILABLE,
            "KEYCLOAK_UNAVAILABLE",
            "Identity directory is unavailable",
            Map.of());
      }
    } catch (ManagerApiException ex) {
      throw ex;
    } catch (Exception ex) {
      log.warn("Keycloak create user failed: {}", ex.getClass().getSimpleName());
      throw new ManagerApiException(
          HttpStatus.SERVICE_UNAVAILABLE,
          "KEYCLOAK_UNAVAILABLE",
          "Identity directory is unavailable",
          Map.of());
    }
  }

  @Override
  public void update(String userId, String name, boolean enabled) {
    try {
      UserResource resource = usersResource().get(userId);
      UserRepresentation user = resource.toRepresentation();
      user.setFirstName(name);
      user.setEnabled(enabled);
      resource.update(user);
      if (!enabled) {
        resource.logout();
      }
    } catch (NotFoundException ex) {
      throw new ManagerApiException(
          HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "User not found", Map.of());
    } catch (Exception ex) {
      log.warn("Keycloak update user failed: {}", ex.getClass().getSimpleName());
      throw new ManagerApiException(
          HttpStatus.SERVICE_UNAVAILABLE,
          "KEYCLOAK_UNAVAILABLE",
          "Identity directory is unavailable",
          Map.of());
    }
  }

  @Override
  public void close() {
    keycloak.close();
  }
}
