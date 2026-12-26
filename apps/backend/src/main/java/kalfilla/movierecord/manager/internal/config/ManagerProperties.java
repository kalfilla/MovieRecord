package kalfilla.movierecord.manager.internal.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "movierecord.manager")
public record ManagerProperties(
    String issuer,
    String client,
    String base,
    String audience,
    String jwks,
    boolean development,
    String adminUrl,
    String adminClient,
    String adminSecret,
    String primeUiLicense) {

  private static final String REALMS_MARKER = "/realms/";
  private static final String DEFAULT_REALM = "movierecord-dev";

  /**
   * Derives the Keycloak realm name from the configured OIDC issuer URI, falling back to the
   * development realm when absent or malformed.
   */
  public String realm() {
    if (issuer == null || issuer.isBlank()) {
      return DEFAULT_REALM;
    }
    int idx = issuer.indexOf(REALMS_MARKER);
    if (idx < 0) {
      return DEFAULT_REALM;
    }
    String tail = issuer.substring(idx + REALMS_MARKER.length());
    int slash = tail.indexOf('/');
    String name = slash >= 0 ? tail.substring(0, slash) : tail;
    return name.isBlank() ? DEFAULT_REALM : name;
  }
}
