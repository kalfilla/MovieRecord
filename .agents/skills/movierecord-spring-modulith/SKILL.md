---
name: movierecord-spring-modulith
description: >-
  MovieRecord backend engineering runbook for Java 25, Spring Boot 4.2.1, Spring Modulith 2.2.0,
  PostgreSQL 17 JDBC, Flyway, Jackson 3, and RFC 9457 ProblemDetail error handling. Activate when
  creating or modifying modules, REST endpoints, repositories, migrations, or tests under
  apps/backend/.
---

# MovieRecord Spring Modulith Skill

Follow [docs/engineering.md](../../../docs/engineering.md), [apps/backend/AGENTS.md](../../../apps/backend/AGENTS.md), and [docs/architecture.md](../../../docs/architecture.md) as canonical references.

## Non-Negotiable Architecture Rules

1. **Direct Feature Modules + Explicit `@Import`**:
   - Every domain module lives directly under `kalfilla.movierecord`: 7 active sibling modules (`features` `Type.OPEN`, `security` `Type.OPEN`, `storage`, `jobs`, `catalog`, `viewer`, `manager`; planned `runner`).
   - **One `@RestController` per resource & domain-scoped routes (Option A)**: Route each resource under its owning module's `/api/v1/<domain>/*` prefix (`storage` owns `/api/v1/storage/{roots,units,agents}` & `/api/v1/agent/*`; `jobs` owns `/api/v1/jobs`, `/api/v1/jobs/normalization`, `/api/v1/circuit-breakers`; `catalog` owns `/api/v1/catalog/{masters,libraries,collections}`; `viewer` owns `/api/v1/viewer/{profiles,items}`; `manager` owns `/api/v1/manager/{config,me,users,system-health}`). Never create god controllers (do not reintroduce a monolithic `ManagerDomainController`).
   - `MovieRecordApplication` uses `@Modulithic` with explicit `@Import` (no blind component scanning). Every new controller, service, repository, config, or `@RestControllerAdvice` MUST be added to its `*Module.java` `@Import({...})`.
   - Declare cross-module synchronous dependencies explicitly via `@ApplicationModule(allowedDependencies = { ... })` in `package-info.java`. Never import another module's `internal/` package.
2. **Strict 3-Layer `internal/` Encapsulation**:
   - Module root holds public contracts, contract DTOs, and domain event `record`s only.
   - Implementations live in `internal/controller/`, `internal/service/`, `internal/repository/`, and `internal/config/`.
   - Dependency flow is strictly downward: `controller -> service -> repository`.
   - Use Lombok (`@RequiredArgsConstructor`, `@Slf4j`) selectively for constructor injection and logging; keep Java `record`s for immutable boundary DTOs.
3. **Spring Boot 4.2.1 Uses Jackson 3 (`tools.jackson.*`)**:
   - Import `tools.jackson.databind.ObjectMapper`, `JsonNode`, and `tools.jackson.core.JacksonException` — never Jackson 2 `com.fasterxml.jackson.*` for `JsonNode` processing.
   - Removed Jackson 2 methods: use `node.properties()` (not `fields()`), `node.isString()` (not `isTextual()`), `node.asString()` (not `asText()`), and `node.isBoolean()` / `node.asBoolean()`.
4. **PostgreSQL 17 JDBC + Forward-Only Flyway**:
   - Never edit already-applied migrations (`V1__initial_schema.sql`, `V2__manager_avatar.sql`, `V3__manager_user_preferences.sql`). Add new forward-only `V<N>__<description>.sql` files.
   - User state lives in `manager_user` (`subject`, `avatar`, `image`, `preferences JSONB NOT NULL DEFAULT '{}'::jsonb` with `CHECK (jsonb_typeof(preferences) = 'object')`).
   - Always bind JSONB with `CAST(? AS jsonb)` and read with `::text` to avoid driver-specific `PGobject` coupling.
   - For concurrent partial JSONB updates, merge atomically in PostgreSQL: `ON CONFLICT (subject) DO UPDATE SET preferences = COALESCE(manager_user.preferences, '{}'::jsonb) || EXCLUDED.preferences RETURNING preferences::text`.
5. **RFC 9457 `ProblemDetail` Error Handling**:
   - Centralize error handling in `kalfilla.movierecord.security` (`Type.OPEN`): `GlobalProblemDetailHandler` (`@RestControllerAdvice(basePackages = "kalfilla.movierecord")`), `ApiException` (with optional `errors` and response `headers`), and `IdentityVerifier`.
   - Return `application/problem+json` with `type = urn:movierecord:error:<slug>`, `title`, `status`, `detail`, `instance` (guarded via `safeInstance`), stable `code`, and optional `errors`.
   - Never leak stack traces, SQL fragments, absolute paths, raw exception messages, or PII (such as JWT subjects) in responses or server logs.
   - Always fail closed on missing/invalid JWT claims (guard `claims.getAudience() == null`).
6. **Pagination & Feature Activation**:
   - Bind Spring Data `Pageable` with bounded page size, allowlisted sort fields, unique tie-breaker, and `PagedModel` serialization (`0`-based on the wire).
   - Gate optional modules with `@ConditionalOn*` annotations under `kalfilla.movierecord.features`; never query DB, network, or hardware inside Spring conditions.

## Verification Steps

Run from `/workspaces/MovieRecord` after backend changes:

1. `bash scripts/java-format.sh check` (fix with `bash scripts/java-format.sh write`; zero wildcard imports).
2. `mvn -f apps/backend/pom.xml test` — confirm `ModulithArchitectureTest`, `ApplicationContextRunner` context tests (enabled & disabled flags), unit tests, and `MockMvcBuilders.standaloneSetup(...).setControllerAdvice(new GlobalProblemDetailHandler())` tests all pass.
3. `mvn -f apps/backend/pom.xml package -DskipTests` when packaging or dependency wiring changes.
4. For SQL/Flyway changes, explicitly report if the migration was not yet executed against a live PostgreSQL 17 database.
