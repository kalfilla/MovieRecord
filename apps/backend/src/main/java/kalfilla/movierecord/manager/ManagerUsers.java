package kalfilla.movierecord.manager;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

final class ManagerUsers {
  private final RestClient client;
  private final String clientId;
  private final String secret;

  ManagerUsers(ManagerProperties properties) {
    client = RestClient.create(properties.adminUrl());
    clientId = properties.adminClient();
    secret = properties.adminSecret();
  }

  private String token() {
    var form = new LinkedMultiValueMap<String, String>();
    form.add("grant_type", "client_credentials");
    form.add("client_id", clientId);
    form.add("client_secret", secret);
    try {
      Map<?, ?> result =
          client
              .post()
              .uri("/realms/movierecord-dev/protocol/openid-connect/token")
              .contentType(MediaType.APPLICATION_FORM_URLENCODED)
              .body(form)
              .retrieve()
              .body(Map.class);
      if (result == null || !(result.get("access_token") instanceof String t))
        throw new IllegalStateException();
      return t;
    } catch (Exception ex) {
      throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE);
    }
  }

  private String path(String id) {
    return "/admin/realms/movierecord-dev/users/" + id;
  }

  private String id(String id) {
    if (!id.matches("[0-9a-fA-F-]{36}")) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
    return id;
  }

  private Map<?, ?> get(String id, String token) {
    try {
      return client
          .get()
          .uri(path(id(id)))
          .headers(h -> h.setBearerAuth(token))
          .retrieve()
          .body(Map.class);
    } catch (RestClientResponseException ex) {
      throw new ResponseStatusException(
          ex.getStatusCode().value() == 404
              ? HttpStatus.NOT_FOUND
              : HttpStatus.SERVICE_UNAVAILABLE);
    }
  }

  private boolean protectedUser(String id, String token) {
    try {
      List<?> roles =
          client
              .get()
              .uri(path(id(id)) + "/role-mappings/realm/composite")
              .headers(h -> h.setBearerAuth(token))
              .retrieve()
              .body(List.class);
      return roles != null
          && roles.stream()
              .anyMatch(
                  x -> x instanceof Map<?, ?> r && "movierecord-user-admin".equals(r.get("name")));
    } catch (Exception ex) {
      throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE);
    }
  }

  private Map<String, Object> view(Map<?, ?> user) {
    String first = user.get("firstName") instanceof String s ? s : "";
    return Map.of(
        "id",
        user.get("id"),
        "username",
        user.get("username"),
        "name",
        first,
        "enabled",
        Boolean.TRUE.equals(user.get("enabled")));
  }

  Map<String, Object> find(String userId) {
    id(userId);
    Map<?, ?> user = get(userId, token());
    if (user == null
        || !(user.get("username") instanceof String username)
        || username.startsWith("service-account-")) {
      throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    }
    return view(user);
  }

  Map<String, Object> list(int page, int size) {
    if (page < 0 || size < 1 || size > 100 || page > 10000)
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
    String token = token();
    try {
      List<Map<String, Object>> all = new ArrayList<>();
      for (int first = 0; first < 10000; first += 100) {
        final int offset = first;
        List<?> batch =
            client
                .get()
                .uri(
                    uri ->
                        uri.path("/admin/realms/movierecord-dev/users")
                            .queryParam("first", offset)
                            .queryParam("max", 100)
                            .build())
                .headers(h -> h.setBearerAuth(token))
                .retrieve()
                .body(List.class);
        if (batch == null) throw new IllegalStateException();
        for (Object x : batch)
          if (x instanceof Map<?, ?> user
              && user.get("username") instanceof String name
              && !name.startsWith("service-account-")) all.add(view(user));
        if (batch.size() < 100) break;
        if (first == 9900) throw new IllegalStateException();
      }
      int total = all.size();
      int from = Math.min(page * size, total);
      List<Map<String, Object>> result = all.subList(from, Math.min(from + size, total));
      return Map.of(
          "content",
          result,
          "page",
          Map.of(
              "number",
              page,
              "size",
              size,
              "totalElements",
              total,
              "totalPages",
              (total + size - 1) / size));
    } catch (Exception ex) {
      throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE);
    }
  }

  record Create(String username, String name, String password) {}

  record Update(String name, Boolean enabled) {}

  void create(Create input) {
    if (input.username() == null
        || !input.username().matches("[A-Za-z0-9._-]{1,64}")
        || input.name() == null
        || input.name().isBlank()
        || input.name().length() > 100
        || input.password() == null
        || input.password().isBlank()
        || input.password().length() > 256)
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
    try {
      client
          .post()
          .uri("/admin/realms/movierecord-dev/users")
          .headers(h -> h.setBearerAuth(token()))
          .body(
              Map.of(
                  "username",
                  input.username(),
                  "firstName",
                  input.name().trim(),
                  "enabled",
                  true,
                  "credentials",
                  List.of(
                      Map.of("type", "password", "value", input.password(), "temporary", false))))
          .retrieve()
          .toBodilessEntity();
    } catch (RestClientResponseException ex) {
      throw new ResponseStatusException(
          ex.getStatusCode().value() == 409 ? HttpStatus.CONFLICT : HttpStatus.SERVICE_UNAVAILABLE);
    }
  }

  void update(String userId, Update input) {
    if (input.name() == null
        || input.name().isBlank()
        || input.name().length() > 100
        || input.enabled() == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
    String token = token();
    Map<?, ?> user = get(userId, token);
    if (user == null) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
    if (!(user.get("username") instanceof String username)
        || username.startsWith("service-account-")
        || protectedUser(userId, token)) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
    try {
      client
          .put()
          .uri(path(userId))
          .headers(h -> h.setBearerAuth(token))
          .body(Map.of("firstName", input.name().trim(), "enabled", input.enabled()))
          .retrieve()
          .toBodilessEntity();
      if (!input.enabled())
        client
            .post()
            .uri(path(userId) + "/logout")
            .headers(h -> h.setBearerAuth(token))
            .retrieve()
            .toBodilessEntity();
    } catch (Exception ex) {
      throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE);
    }
  }
}
