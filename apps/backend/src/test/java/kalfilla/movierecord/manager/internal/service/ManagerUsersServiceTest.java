package kalfilla.movierecord.manager.internal.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import kalfilla.movierecord.manager.ManagerApiException;
import kalfilla.movierecord.manager.internal.config.ManagerProperties;
import kalfilla.movierecord.manager.internal.repository.DirectoryUser;
import kalfilla.movierecord.manager.internal.repository.UsersDirectory;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

class ManagerUsersServiceTest {
  private static final String USER_ID = "11111111-1111-1111-1111-111111111111";
  private static final String OTHER_ID = "22222222-2222-2222-2222-222222222222";

  private final UsersDirectory directory = mock(UsersDirectory.class);
  private final ManagerUsersService service = new ManagerUsersService(directory);

  @Test
  void listsPagedUsersExcludingServiceAccounts() {
    when(directory.listAllUsers())
        .thenReturn(
            List.of(
                new DirectoryUser(USER_ID, "alice", "Alice", true),
                new DirectoryUser(OTHER_ID, "service-account-bot", "Bot", true),
                new DirectoryUser("33333333-3333-3333-3333-333333333333", "bob", "Bob", false)));
    var response = service.list(0, 1);
    assertEquals(1, response.content().size());
    assertEquals("alice", response.content().getFirst().username());
    assertEquals(0, response.number());
    assertEquals(1, response.size());
    assertEquals(2, response.totalElements());
    assertEquals(2, response.totalPages());
  }

  @Test
  void rejectsInvalidPagination() {
    for (int[] pair : new int[][] {{-1, 20}, {10_001, 20}, {0, 0}, {0, 101}}) {
      var error = assertThrows(ManagerApiException.class, () -> service.list(pair[0], pair[1]));
      assertEquals(HttpStatus.BAD_REQUEST, error.status());
      assertEquals("PAGINATION_INVALID", error.code());
    }
  }

  @Test
  void findsSingleUserAndHidesServiceAccounts() {
    var alice = new DirectoryUser(USER_ID, "alice", "Alice", true);
    when(directory.findById(USER_ID)).thenReturn(Optional.of(alice));
    assertEquals(alice, service.find(USER_ID));

    when(directory.findById(OTHER_ID))
        .thenReturn(Optional.of(new DirectoryUser(OTHER_ID, "service-account-bot", "Bot", true)));
    var hidden = assertThrows(ManagerApiException.class, () -> service.find(OTHER_ID));
    assertEquals(HttpStatus.NOT_FOUND, hidden.status());
    assertEquals("USER_NOT_FOUND", hidden.code());

    var invalid = assertThrows(ManagerApiException.class, () -> service.find("not-a-uuid"));
    assertEquals(HttpStatus.BAD_REQUEST, invalid.status());
    assertEquals("USER_ID_INVALID", invalid.code());
  }

  @Test
  void validatesCreateRequestAndMapsDuplicateConflict() {
    assertEquals(
        HttpStatus.BAD_REQUEST,
        assertThrows(ManagerApiException.class, () -> service.create("bad user!", "Alice", "x"))
            .status());
    assertEquals(
        HttpStatus.BAD_REQUEST,
        assertThrows(ManagerApiException.class, () -> service.create("alice", " ", "secret"))
            .status());
    assertEquals(
        HttpStatus.BAD_REQUEST,
        assertThrows(ManagerApiException.class, () -> service.create("alice", "Alice", ""))
            .status());

    doThrow(
            new ManagerApiException(
                HttpStatus.CONFLICT,
                "USER_CONFLICT",
                "A user with that username already exists",
                Map.of()))
        .when(directory)
        .create("alice", "Alice", "synthetic-pass");
    var conflict =
        assertThrows(
            ManagerApiException.class,
            () -> service.create("alice", "  Alice  ", "synthetic-pass"));
    assertEquals(HttpStatus.CONFLICT, conflict.status());
    assertEquals("USER_CONFLICT", conflict.code());
  }

  @Test
  void protectsAdminsAndServiceAccountsOnUpdate() {
    when(directory.findById(USER_ID))
        .thenReturn(Optional.of(new DirectoryUser(USER_ID, "admin", "Admin", true)));
    when(directory.isProtectedUser(USER_ID)).thenReturn(true);
    var protectedError =
        assertThrows(ManagerApiException.class, () -> service.update(USER_ID, "Admin 2", false));
    assertEquals(HttpStatus.FORBIDDEN, protectedError.status());
    assertEquals("USER_PROTECTED", protectedError.code());

    when(directory.findById(OTHER_ID))
        .thenReturn(Optional.of(new DirectoryUser(OTHER_ID, "alice", "Alice", true)));
    when(directory.isProtectedUser(OTHER_ID)).thenReturn(false);
    service.update(OTHER_ID, "  Alice Updated  ", false);
    verify(directory).update(OTHER_ID, "Alice Updated", false);
  }

  @Test
  void derivesRealmFromIssuerWithFallback() {
    var dev =
        new ManagerProperties(
            "http://localhost:4200/auth/realms/movierecord-dev",
            "movierecord",
            "http://localhost:4200",
            "movierecord",
            "http://keycloak:8080/realms/movierecord-dev/protocol/openid-connect/certs",
            true,
            "http://keycloak:8080",
            "svc",
            "secret",
            "");
    assertEquals("movierecord-dev", dev.realm());

    var prod =
        new ManagerProperties(
            "https://id.example.test/realms/custom-realm",
            "movierecord",
            "https://app.example.test",
            "movierecord",
            "https://id.example.test/realms/custom-realm/protocol/openid-connect/certs",
            false,
            "https://id.example.test",
            "svc",
            "secret",
            "");
    assertEquals("custom-realm", prod.realm());

    var fallback = new ManagerProperties("", "c", "b", "a", "j", false, "u", "svc", "secret", "");
    assertEquals("movierecord-dev", fallback.realm());
  }
}
