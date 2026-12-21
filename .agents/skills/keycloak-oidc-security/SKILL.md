---
name: keycloak-oidc-security
description: >-
  Keycloak 26.4.7, OIDC + PKCE, RS256 stateless JWT validation, Keycloak Admin Client, and local
  development provisioning runbook for MovieRecord. Activate when modifying authentication,
  ManagerIdentity, KeycloakUsersClient, realm config, oidc-client-ts, or provision-manager-dev.py.
---

# Keycloak & OIDC Security Skill

Follow [docs/devcontainers.md](../../../docs/devcontainers.md), [docs/decisions.md](../../../docs/decisions.md), and the `security-code-review` skill.

## Development Topology & Credentials

- **Realm**: `movierecord-dev` imported from `.devcontainer/services/movierecord-dev-realm.json` if missing.
- **Public issuer (browser)**: `http://localhost:4200/auth/realms/movierecord-dev` (proxied by NGINX with `X-Forwarded-*` headers; `KC_HOSTNAME=http://localhost:4200/auth`).
- **Internal JWKS (backend)**: `http://keycloak:8080/realms/movierecord-dev/protocol/openid-connect/certs`.
- **Admin console**: `http://127.0.0.1:9080/admin/` (loopback only).
- **Local dev-only accounts**: Keycloak master `admin`/`admin`; realm accounts `admin`/`admin` (has `movierecord-user-admin` role) and `user`/`user`. Never commit production secrets.
- **Idempotent provisioning**: `scripts/provision-manager-dev.py` creates missing dev accounts, updates redirect URIs/origins, configures 5-minute access token lifetime, and grants service-account roles without overwriting existing accounts/passwords.

## Backend Rules (`ManagerIdentity`, `KeycloakUsersClient`)

- **Fail closed**: Require non-blank `issuer`, `client`, `base`, `audience`, and `jwks` properties at startup. In non-development mode (`development=false`), enforce `https://` with no userinfo and no path/query/fragment on `base`.
- **Stateless `RS256` verification (`nimbus-jose-jwt`)**: Always validate `typ == "Bearer"`, exact `issuer`, `claims.getAudience() != null && claims.getAudience().contains(audience)`, non-blank `subject`, and future `expirationTime`.
- **Role checks**: Derive admin privileges strictly from `realm_access.roles` containing `movierecord-user-admin`. Protect administrator accounts from self/peer edits via the Manager user-admin endpoint (`403 FORBIDDEN`).
- **Admin Client (`keycloak-admin-client-jackson3`)**: Keep all Keycloak Admin Client calls isolated in `internal/repository/KeycloakUsersClient.java` (never leak Keycloak SDK types into controllers or services).
- **Profile preview vs impersonation**: Keep MovieRecord profile preview read-only under the administrator identity. Real Keycloak impersonation requires explicit delegated grants and auditing.

## Frontend Rules (`oidc-client-ts`)

- Keep `AuthTokenService` (`UserManager` + `isAuthenticated` signal) separate from `AuthService` so `authInterceptor` has zero circular DI.
- Pair `withDisabledInitialNavigation()` in `app.config.ts` with `this.router.initialNavigation()` in `AuthService.start()` `finally` so `adminGuard` evaluates after `/me` loads on direct deep-link reloads (`/manager/users?registro=...`).
- Pass return URLs through `safeReturnUrl()` before and after `signinRedirect`.
- Catch avatar image fetch failures in `refreshProfile()` and fall back to initials so a transient image error never breaks an otherwise valid login session.
- Skip Bearer injection for `/api/v1/manager/config` and strictly match `/api/v1/manager` or `/api/v1/manager/*`.

## Verification

- `mvn -f apps/backend/pom.xml test` (verify `ManagerUsersServiceTest`, `ProfileControllerTest`, `PreferencesControllerTest`, and `401`/`403` `ProblemDetail` paths).
- `pnpm --filter movierecord-web run build`.
- Explicitly note if live browser OIDC PKCE login, 5-minute token renewal, or Keycloak container provisioning was not executed.
