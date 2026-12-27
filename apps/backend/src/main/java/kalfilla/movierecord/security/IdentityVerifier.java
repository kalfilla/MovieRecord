package kalfilla.movierecord.security;

import com.nimbusds.jwt.JWTClaimsSet;

/** Shared contract for verifying bearer tokens and checking administrator roles. */
public interface IdentityVerifier {
  JWTClaimsSet requireIdentity(String authorization);

  void requireCatalogAdmin(String authorization);

  boolean isAdmin(JWTClaimsSet claims);
}
