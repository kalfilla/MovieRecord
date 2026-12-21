---
name: security-code-review
description: >-
  Defensive security, privacy, and OWASP code review checklist adapted to MovieRecord (Keycloak
  OIDC/JWT, PostgreSQL JDBC/JSONB, RFC 9457 ProblemDetail, safe filesystem/media handling, Angular
  22 XSS/SVG hygiene, and Dev Container isolation). Activate when auditing changes or running
  independent reviewer assessments.
---

# Security Code Review Skill (MovieRecord)

Follow [AGENTS.md](../../../AGENTS.md), [docs/architecture.md](../../../docs/architecture.md), and the `movierecord-media-safety` skill. Report findings with exact file paths, line numbers, severity (`High` / `Medium` / `Low`), concrete evidence, and minimal fix recommendations.

## 1. Authentication, Authorization & Identity

- **Fail-closed JWT verification (`ManagerIdentity`)**: Verify `typ == "Bearer"`, exact `iss`, `aud != null && aud.contains(audience)`, non-blank `sub`, and unexpired `exp`. Production endpoints must require HTTPS.
- **Server-side authorization**: Every `/me*` route calls `identity.requireIdentity(auth)`; admin endpoints call `requireCatalogAdmin` / enforce `movierecord-user-admin`. Frontend guards (`adminGuard`) are UX only, never security boundaries.
- **SPA Token & Redirect Safety**:
  - `authInterceptor` attaches Bearer tokens strictly to `/api/v1/manager` or `/api/v1/manager/*` (excluding `/config` and never third-party hosts).
  - Return URLs pass through `safeReturnUrl()` (blocks `//`, `\`, cross-origin, and non-`/manager/` paths).

## 2. Injection, API Errors & Privacy

- **SQL / JDBC**: Parameterized `JdbcTemplate` queries only — never concatenate user input into SQL, sort columns, or table names. Bind JSONB with `CAST(? AS jsonb)`.
- **Input validation**: Enforce strict allowlists, types, and lengths on JSONB preferences, usernames, pagination `size`/sort fields, and uploads (check magic bytes + MIME + dimensions + size).
- **RFC 9457 `ProblemDetail`**: Never return stack traces, SQL fragments, absolute host paths, or raw exception messages to clients. Guard `URI.create(request.getRequestURI())` (`safeInstance`). Cap/bound echoed unknown keys in validation error maps.
- **Log privacy**: Never log JWT tokens, secrets, passwords, full exception messages containing SQL/paths, `tests/mockdata-filesystem.json` contents, or PII (e.g., JWT `subject`).

## 3. Filesystem, Media Pipeline & AI Output

- Block path traversal (`..`), absolute paths in relative parameters, reserved OS filenames, collisions, and symlink/junction escapes (verify `realpath` containment).
- Treat sidecar files (`.nfo`, subtitles, metadata) and AI model output strictly as **untrusted data**: redact secrets before indexing, never execute sidecars, never grant write access to AI, and never pass untrusted input into shell commands.
- Require explicit operator approval and staging/verification/journaling before destructive/move operations; never auto-delete.

## 4. Frontend & Dev Container Hygiene

- **Angular / Prototypes**: Zero `innerHTML` on untrusted data, zero `bypassSecurityTrust*`, zero external font/CDN URLs. Live-SVG hydration (`brand-logo`) must parse only our own `/brand/movierecord.svg` via `DOMParser('image/svg+xml')`, check `<parsererror>`, and strip `<script>`, `on*` handlers, and editor metadata.
- **Object URLs**: Revoke replaced/destroyed `URL.createObjectURL(...)` handles and guard async avatar refreshes against races.
- **Dev Container / Compose**: Loopback-only published ports (`127.0.0.1:*`), no Docker socket mount in Compose, read-only `~/.ssh`, `~/.npmrc`, filtered public host CA export, `./nginx:/etc/nginx/conf.d:ro`, `../prototypes`, and `../brand`. No committed credentials or private paths.
