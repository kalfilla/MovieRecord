package kalfilla.movierecord.manager;

import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.jwk.source.RemoteJWKSet;
import com.nimbusds.jose.proc.JWSVerificationKeySelector;
import com.nimbusds.jose.proc.SecurityContext;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.proc.DefaultJWTProcessor;
import java.net.URI;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.springframework.core.env.Environment;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

final class ManagerIdentity {
  record Config(String issuer, String client, String base) {}

  private final Config config;
  private final String audience;
  private final DefaultJWTProcessor<SecurityContext> verifier = new DefaultJWTProcessor<>();

  ManagerIdentity(Environment env) throws Exception {
    config = new Config(required(env, "MR_MANAGER_ISSUER"), required(env, "MR_MANAGER_CLIENT"),
        required(env, "MR_MANAGER_BASE"));
    audience = required(env, "MR_MANAGER_AUDIENCE");
    URI jwks = URI.create(required(env, "MR_MANAGER_JWKS"));
    boolean development = env.getProperty("MR_MANAGER_DEV", Boolean.class, false);
    boolean trusted = development
        ? config.issuer().equals("http://localhost:8080/realms/movierecord-dev")
            && config.base().equals("http://localhost:4174")
            && jwks.toString().equals("http://keycloak:8080/realms/movierecord-dev/protocol/openid-connect/certs")
        : https(URI.create(config.issuer())) && https(URI.create(config.base())) && https(jwks);
    URI base = URI.create(config.base());
    if (!trusted || !base.getPath().isEmpty() || base.getRawQuery() != null
        || base.getRawFragment() != null) {
      throw new IllegalStateException("Configure trusted Manager OIDC endpoints and application origin");
    }
    verifier.setJWSKeySelector(new JWSVerificationKeySelector<>(
        JWSAlgorithm.RS256, new RemoteJWKSet<>(jwks.toURL())));
  }

  private static String required(Environment env, String key) {
    String value = env.getRequiredProperty(key);
    if (value.isBlank()) {
      throw new IllegalStateException("Missing " + key);
    }
    return value;
  }

  private static boolean https(URI uri) {
    return "https".equals(uri.getScheme()) && uri.getHost() != null && uri.getUserInfo() == null;
  }

  Config config() {
    return config;
  }

  void requireCatalogAdmin(String authorization) {
    if (authorization == null || !authorization.regionMatches(true, 0, "Bearer ", 0, 7)) {
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
    }
    JWTClaimsSet claims;
    try {
      claims = verifier.process(authorization.substring(7), null);
    } catch (Exception ex) {
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
    }
    if (!config.issuer().equals(claims.getIssuer()) || !claims.getAudience().contains(audience)
        || claims.getSubject() == null || claims.getSubject().isBlank()
        || claims.getExpirationTime() == null || !claims.getExpirationTime().toInstant().isAfter(Instant.now())) {
      throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
    }
    if (!(claims.getClaim("realm_access") instanceof Map<?, ?> realm)
        || !(realm.get("roles") instanceof List<?> roles)
        || !roles.contains("movierecord-catalog-admin")) {
      throw new ResponseStatusException(HttpStatus.FORBIDDEN);
    }
  }
}
