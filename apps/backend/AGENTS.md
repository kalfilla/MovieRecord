# Backend engineering guidance

Java root package: `kalfilla.movierecord`. Prefer bounded I/O, Flyway SQL migrations, and deny-by-default API checks.

Use `application.yaml` for common settings and `application-dev.yaml` for development. Use external settings for deployment. Require a trusted issuer and audience before starting any API. Gate each feature with a dedicated Spring `@Conditional` meta-annotation under `kalfilla.movierecord.features`. Register modules through explicit `@Import` only. Test disabled components, listeners, scheduled tasks, controllers, and independently scanned beans. Never use a Spring condition for live availability. Heavy commands always enqueue, including in all-in-one mode. Use WebSocket events and REST snapshots.

Use Spring Data `Pageable` and `Page<T>` with `org.springframework.data.web.PagedModel` or `VIA_DTO` at the REST boundary. Avoid direct `PageImpl` serialization and duplicate wrappers. Enforce profile scope on counts and content, bounded page size, and allowlisted sort fields with a unique tie breaker.

## Spring Modulith and 3-layer internal architecture

Follow these rules strictly on every backend change (see [docs/engineering.md](../../docs/engineering.md)):

1. **Package-by-feature root modules**: Place cohesive domain modules directly under `kalfilla.movierecord` (`features`, `security` `Type.OPEN`, `storage`, `jobs`, `catalog`, `viewer`, `manager`; planned `runner`). Never create global technical root packages (`controllers`, `services`, `repositories`, `models`).
2. **One `@RestController` per resource & domain-scoped routes (Option A)**: Expose each resource with its own thin `@RestController` under its owning module's `/api/v1/<domain>/*` prefix (`/api/v1/storage/{roots,units,agents}`, `/api/v1/agent/*`, `/api/v1/jobs`, `/api/v1/jobs/normalization`, `/api/v1/circuit-breakers`, `/api/v1/catalog/{masters,libraries,collections}`, `/api/v1/viewer/{profiles,items}`, `/api/v1/manager/{config,me,users,system-health}`). **Never create god controllers** or park unrelated domain resources (like local agents or pairing tokens) under `/api/v1/manager`. `storage` owns local discovery agents & pairing; `kalfilla.movierecord.security` (`Type.OPEN`) owns shared `ApiException`, `IdentityVerifier`, and `GlobalProblemDetailHandler`.
3. **Module root = public API only**: Put only `package-info.java` (`@ApplicationModule`), explicit module configuration (`*Module.java`), public service interfaces, contract DTOs, and domain event `record`s (or explicit `@NamedInterface` subpackages) at the module root.
4. **Standard 3-layer `internal/` package structure**: Place all implementations inside `internal/` with package-private visibility whenever possible:
   - `internal/controller/`: thin `@RestController`s and HTTP Request/Response `record` DTOs.
   - `internal/service/`: service implementations, business logic, and internal domain models/commands.
   - `internal/repository/`: persistence repositories (`JdbcTemplate` / JDBC / future JPA), external client adapters, and persistence row/snapshot models.
   - `internal/config/`: optional Spring configuration, properties, and OpenAPI wiring for that module.
5. **Decoupled communication and events**: Prefer asynchronous domain events (`record` types at the emitter's module root, never persistence entities) handled with `@ApplicationModuleListener`. When synchronous cross-module calls are required, declare them explicitly in `package-info.java` via `@ApplicationModule(allowedDependencies = { ... })`. Never import another module's `internal/` package or create cyclic dependencies.
6. **Verification**: Keep `ModulithArchitectureTest` running `ApplicationModules.of(MovieRecordApplication.class).verify()` passing on every change. Prefer `@ApplicationModuleTest` for isolated module integration tests rather than full `@SpringBootTest`. Spring Modulith verification complements—and does not replace—Spring context tests for `@ConditionalOn*` feature flags.

## Java and Spring style

- Use Google Java Style (`google-java-format` 1.35.0 via `scripts/java-format.sh`), explicit imports (no wildcard imports), one top-level type per file, 2-space indentation, and 100-column target.
- Use `UpperCamelCase` for types, `lowerCamelCase` for methods/fields, `UPPER_SNAKE_CASE` for constants, and lowercase packages.
- Prefer constructor injection into `private final` fields (Lombok `@RequiredArgsConstructor` where it improves clarity) without redundant `@Autowired`. Use Java `record`s for immutable boundary data. Avoid exposing persistence entities or mutable collections.
- Keep controllers thin. Validate input, map exceptions centrally to safe `ProblemDetail` payloads with stable error codes as features migrate, and never serialize stack traces, secrets, or absolute paths.
- Place transactions around use cases. Keep network, FFmpeg, and storage operations outside long database transactions. Use `Instant` and explicit zones for time boundaries. Persist sizes as integer bytes. Parameterize queries. Before V1, consolidate schema changes into the initial Flyway migration and verify against disposable development databases; start forward-only migrations at V1.
- Job consumers must support duplicate delivery, cancellation, stale leases, and idempotent retries. Revalidate profile permissions and runner capabilities when claiming work. Do not retry destructive operations without reconciling persisted state.
- Test domain rules independently, conditional modules with Spring context tests, authorization at endpoint level, and SQL claims with real PostgreSQL in isolated integration tests. Never claim tests ran until executed.

## Agent coordination

Respect the approved contracts and task ownership established by the root `AGENTS.md`. Do not edit another agent's assigned files, shared contracts, or repository-wide settings without agreement from the main session. Report actual checks and any unavailable runtime or hardware. Do not independently spawn agents; request specialist input through the main session.
