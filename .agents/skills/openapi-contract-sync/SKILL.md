---
name: openapi-contract-sync
description: >-
  OpenAPI 3.2 (Springdoc 3.3.0) and Angular TypeScript API contract synchronization guide for
  MovieRecord. Activate when adding or modifying REST endpoints, request/response DTO records,
  RFC 9457 ProblemDetail responses, Swagger annotations, or apps/web/src/manager/core/api/.
---

# OpenAPI & Frontend Contract Sync Skill

Local inspection URLs when backend + NGINX are running:

- **OpenAPI JSON**: `http://localhost:4200/v3/api-docs`
- **Swagger UI**: `http://localhost:4200/swagger-ui.html` (or `http://localhost:8080/swagger-ui.html`)

## Backend OpenAPI Discipline (`apps/backend/`)

- Respect **domain-scoped route prefixes (Option A — 1 `@RestController` per resource)**:
  - `/api/v1/storage/*` (`roots`, `units`, `agents` including pairing tokens)
  - `/api/v1/agent/*` (agent pairing & heartbeat protocol — unauthenticated by OIDC Bearer)
  - `/api/v1/jobs/*` & `/api/v1/circuit-breakers/*`
  - `/api/v1/catalog/*` (`masters`, `libraries`, `collections`)
  - `/api/v1/viewer/*` (`profiles`, `items`, byte-range `stream`)
  - `/api/v1/manager/*` (`config`, `me`, `users`, `system-health`)
- Group endpoints cleanly with `@Tag(name = "...")` and mark authenticated endpoints with `@SecurityRequirement(name = "oauth2")`.
- Document HTTP DTO `record`s in `internal/controller/` with `@Schema(description = ..., allowableValues = ...)` so generated schemas match runtime validation exactly.
- When an endpoint accepts `tools.jackson.databind.JsonNode` for strict allowlist/null/type validation (e.g., `PUT /api/v1/manager/me/preferences`), annotate the parameter with `@io.swagger.v3.oas.annotations.parameters.RequestBody(content = @Content(schema = @Schema(implementation = <TypedRequestOrResponse>.class)))`.
- Document non-2xx responses with `ProblemDetail` schema (`mediaType = MediaType.APPLICATION_PROBLEM_JSON_VALUE`, `schema = @Schema(implementation = ProblemDetail.class)`).
- Keep wire contracts explicit:
  - Pagination uses `0`-based `page` on the wire (`PagedModel` / `PageInfo`: `number`, `size`, `totalElements`, `totalPages`).
  - Prefer returning canonical updated resources on `PUT` when the client needs to reconcile merged state; document empty `200`/`204` responses honestly when methods return `void`.

## Frontend Contract Sync (`apps/web/src/manager/core/`)

1. Update TypeScript types in `core/models/manager.models.ts` in the same change as any backend DTO change (strict types; `unknown` over `any`).
2. Update `core/api/manager-api.service.ts` to match exact HTTP methods, URL paths, query params, and return types (`Promise<void>` for `void` endpoints — never declare a fake JSON body type).
3. Keep `core/auth/auth.interceptor.ts` aligned with the Bearer token boundary: attach tokens to `/api/v1/*`, excluding `/api/v1/manager/config`, `/api/v1/agent*`, `127.0.0.1:4820`, and external origins.
4. Parse errors consistently via `core/api/api-error.ts` (`parseApiError`) using RFC 9457 `ProblemDetail` fields (`status`, `code`, `detail`, `errors`).
5. When adding a new top-level SPA route (`/manager/<route>`), update **both** `apps/web/src/manager/app.routes.ts` **and** `ManagerPage.java` so direct browser refreshes do not return `404`.
6. Update `en`, `es`, and `ca` messages in `core/i18n/messages.ts` for any new validation or error codes surfaced in the UI.

## Verification

- Backend: `bash scripts/java-format.sh check && mvn -f apps/backend/pom.xml test`.
- Frontend: `pnpm --dir apps/web run test && pnpm --dir apps/web run typecheck && pnpm --dir apps/web run build`.
- When the dev backend is running, inspect `http://localhost:4200/v3/api-docs` to confirm the live generated schema matches `manager.models.ts` (otherwise explicitly report live OpenAPI inspection as not run).
