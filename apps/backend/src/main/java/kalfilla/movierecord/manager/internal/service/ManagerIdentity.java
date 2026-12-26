package kalfilla.movierecord.manager.internal.service;

import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.jwk.source.JWKSourceBuilder;
import com.nimbusds.jose.proc.JWSVerificationKeySelector;
import com.nimbusds.jose.proc.SecurityContext;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.proc.DefaultJWTProcessor;
import java.net.URI;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import kalfilla.movierecord.manager.ManagerApiException;
import kalfilla.movierecord.manager.internal.config.ManagerProperties;
import org.springframework.http.HttpStatus;

public final class ManagerIdentity {
  public record Config(String issuer, String client, String base, String primeUiLicense) {}

  private final Config config;
  private final String audience;
  private final DefaultJWTProcessor<SecurityContext> verifier = new DefaultJWTProcessor<>();

  public ManagerIdentity(ManagerProperties properties) throws Exception {
    config =
        new Config(
            required(properties.issuer(), "issuer"),
            required(properties.client(), "client"),
            required(properties.base(), "base"),
            properties.primeUiLicense() == null ? "" : properties.primeUiLicense().trim());
    audience = required(properties.audience(), "audience");
    URI jwks = URI.create(required(properties.jwks(), "jwks"));
    boolean development = properties.development();
    boolean trusted =
        development
            ? config.issuer().equals("http://localhost:4200/auth/realms/movierecord-dev")
                && config.base().equals("http://localhost:4200")
                && jwks.toString()
                    .equals(
                        "http://keycloak:8080/realms/movierecord-dev/protocol/openid-connect/certs")
            : https(URI.create(config.issuer())) && https(URI.create(config.base())) && https(jwks);
    URI base = URI.create(config.base());
    if (!trusted
        || !base.getPath().isEmpty()
        || base.getRawQuery() != null
        || base.getRawFragment() != null) {
      throw new IllegalStateException(
          "Configure trusted Manager OIDC endpoints and application origin");
    }
    verifier.setJWSKeySelector(
        new JWSVerificationKeySelector<>(
            JWSAlgorithm.RS256, JWKSourceBuilder.create(jwks.toURL()).build()));
  }

  private static String required(String value, String key) {
    if (value == null || value.isBlank()) {
      throw new IllegalStateException("Missing " + key);
    }
    return value;
  }

  private static boolean https(URI uri) {
    return "https".equals(uri.getScheme()) && uri.getHost() != null && uri.getUserInfo() == null;
  }

  public Config config() {
    return config;
  }

  public JWTClaimsSet requireIdentity(String authorization) {
    if (authorization == null || !authorization.regionMatches(true, 0, "Bearer ", 0, 7)) {
      throw new ManagerApiException(
          HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "Missing or invalid bearer token", Map.of());
    }
    JWTClaimsSet claims;
    try {
      claims = verifier.process(authorization.substring(7), null);
    } catch (Exception ex) {
      throw new ManagerApiException(
          HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "Invalid or expired bearer token", Map.of());
    }
    if (!"Bearer".equals(claims.getClaim("typ"))
        || !config.issuer().equals(claims.getIssuer())
        || claims.getAudience() == null
        || !claims.getAudience().contains(audience)
        || claims.getSubject() == null
        || claims.getSubject().isBlank()
        || claims.getExpirationTime() == null
        || !claims.getExpirationTime().toInstant().isAfter(Instant.now())) {
      throw new ManagerApiException(
          HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", "Invalid token claims", Map.of());
    }
    return claims;
  }

  public boolean isAdmin(JWTClaimsSet claims) {
    return claims.getClaim("realm_access") instanceof Map<?, ?> realm
        && realm.get("roles") instanceof List<?> roles
        && roles.contains("movierecord-user-admin");
  }

  public boolean isDev(JWTClaimsSet claims) {
    return claims.getClaim("realm_access") instanceof Map<?, ?> realm
        && realm.get("roles") instanceof List<?> roles
        && roles.contains("movierecord-dev");
  }

  public void requireCatalogAdmin(String authorization) {
    JWTClaimsSet claims = requireIdentity(authorization);
    if (!(claims.getClaim("realm_access") instanceof Map<?, ?> realm)
        || !(realm.get("roles") instanceof List<?> roles)
        || !roles.contains("movierecord-user-admin")) {
      throw new ManagerApiException(
          HttpStatus.FORBIDDEN, "FORBIDDEN", "Catalog administrator role required", Map.of());
    }
  }
}
