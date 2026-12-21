package kalfilla.movierecord.tv.internal.service;

import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.jwk.source.RemoteJWKSet;
import com.nimbusds.jose.proc.JWSVerificationKeySelector;
import com.nimbusds.jose.proc.SecurityContext;
import com.nimbusds.jwt.proc.DefaultJWTProcessor;
import java.net.URI;
import java.util.Date;
import java.util.Map;
import java.util.Set;
import org.springframework.core.env.Environment;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public final class TvIdentityService {
  private final boolean local;
  private final String issuer;
  private final String audience;
  private final String client;
  private final String base;
  private final DefaultJWTProcessor<SecurityContext> verifier = new DefaultJWTProcessor<>();

  public TvIdentityService(Environment env) throws Exception {
    local = env.getProperty("mr.local", Boolean.class, false);
    issuer = env.getRequiredProperty("movierecord.identity.issuer");
    audience = env.getRequiredProperty("movierecord.identity.audience");
    client = env.getProperty("movierecord.identity.client", "movierecord");
    if (local) {
      if (!"127.0.0.1".equals(env.getProperty("server.address"))) {
        throw new IllegalStateException("Local mode requires loopback");
      }
      base = "http://127.0.0.1:" + env.getProperty("server.port");
    } else {
      base = env.getRequiredProperty("movierecord.identity.public-url");
      String keys = env.getRequiredProperty("movierecord.identity.jwks");
      if (!issuer.startsWith("https://")
          || audience.isBlank()
          || !keys.startsWith("https://")
          || !base.startsWith("https://")
          || base.endsWith("/")) {
        throw new IllegalStateException("Configure HTTPS OIDC, audience and public URL");
      }
      verifier.setJWSKeySelector(
          new JWSVerificationKeySelector<>(
              JWSAlgorithm.RS256, new RemoteJWKSet<>(URI.create(keys).toURL())));
    }
  }

  public String base() {
    return base;
  }

  public Map<String, Object> settings() {
    return Map.of("local", local, "issuer", issuer, "client", client, "base", base);
  }

  public String subject(String bearer) {
    try {
      if (local && Set.of("Bearer Alex", "Bearer Noa").contains(bearer)) {
        return bearer.substring(7);
      }
      if (!local && bearer.startsWith("Bearer ")) {
        var c = verifier.process(bearer.substring(7), null);
        if (issuer.equals(c.getIssuer())
            && c.getAudience().contains(audience)
            && c.getExpirationTime().after(new Date())
            && c.getSubject() != null
            && !c.getSubject().isBlank()) {
          return c.getSubject();
        }
      }
    } catch (Exception ignored) {
    }
    throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
  }
}
