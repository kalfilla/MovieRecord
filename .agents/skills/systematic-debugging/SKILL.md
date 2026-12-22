---
name: systematic-debugging
description: >-
  Evidence-first root-cause debugging runbook adapted for MovieRecord (Java 25 / Spring Boot 4.2 /
  Spring Modulith / PostgreSQL 17 JDBC / Angular 22.3 zoneless / NGINX / Keycloak). Activate when
  investigating bugs, test failures, build errors, runtime regressions, or unexpected behavior.
---

# Systematic Debugging Skill

Never guess or stack speculative fixes. Follow this 4-step loop strictly:

## 4-Step Loop

1. **Reproduce minimally**: Capture the exact failing command, HTTP request, status code, console error, or stack trace. Do not change code before reproducing or pinpointing concrete evidence.
2. **Isolate across layers**: Check which boundary failed (NGINX edge -> Angular SPA -> Auth/OIDC -> Spring Controller -> Service -> JDBC Repository -> PostgreSQL/Keycloak). Confirm the exact input and output at that boundary.
3. **Write a failing regression test first** (when practical): Isolate the defect with a minimal synthetic test (JUnit 5 / `MockMvc`, `node:test`, or pure TS check) that fails before the fix.
4. **Apply the minimal fix and re-verify**: Fix the root cause only (no unrelated refactors), then run the full check for the affected toolchain(s) (see `movierecord-quality-gate`).

## MovieRecord Diagnostic Checklist

- **NGINX (`4200`) / Prototypes (`/prototypes/`)**:
  - Rejects non-`localhost:4200` `Host` headers with `444`.
  - Confirm `.devcontainer/nginx` is directory-mounted at `/etc/nginx/conf.d:ro`; run `docker compose -f .devcontainer/compose.yaml exec nginx nginx -t && docker compose -f .devcontainer/compose.yaml exec nginx nginx -s reload` after conf edits.
  - Use `502` checks to verify whether Angular (`4201`) or Spring Boot (`8080`) is actually running inside the workspace container.
- **Spring Boot 4.2 / Modulith / Jackson 3**:
  - Controller, service, repository, or `@RestControllerAdvice` missing at runtime? Check explicit `@Import({...})` in `*Module.java` — `MovieRecordApplication` does not component-scan.
  - Compile error on `fields()` / `asText()` / `isTextual()`? Spring Boot 4 uses **Jackson 3** (`tools.jackson.*`): use `properties()`, `asString()`, `isString()`, `isBoolean()`, `asBoolean()`.
  - Clean incremental compile glitches after renaming/adding records with `mvn -f apps/backend/pom.xml clean test`.
- **PostgreSQL 17 / JDBC / Flyway**:
  - `column "preferences" is of type jsonb but expression is of type character varying`? Bind with `CAST(? AS jsonb)` and read with `::text`.
  - Flyway checksum mismatch? Never edit applied `V1`/`V2`/`V3` migrations; add a forward-only `V<N>` migration.
- **Angular 22.3 Zoneless / Material M3 / OIDC**:
  - Token not attached or sent to wrong URL? Check `authInterceptor` exact `/api/v1/manager/` prefix (skipping `/config`).
  - Circular DI between `HttpClient`, interceptor, and auth? Keep `AuthTokenService` separate from `AuthService`.
  - Direct reload on `/manager/users` or `/manager/storage` bouncing to `/manager`? Check `withDisabledInitialNavigation()` + `router.initialNavigation()` ordering after profile hydration.
  - Out-of-order UI preference rollback? Verify `lastConfirmed` updates only inside `if (version === this.requestVersion)`.
  - Stale font or SVG glitch mismatch? Check `apps/web/public/fonts/` and `apps/web/public/brand/movierecord.svg` match `brand/`.
