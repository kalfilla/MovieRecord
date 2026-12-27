---
title: Engineering Conventions & Spring Modulith Guide
area: engineering
status: active
tags:
  - movierecord
  - engineering
  - java
  - spring-modulith
  - formatting
---

# Engineering conventions and Spring Modulith guide

This document combines MovieRecord's formatting rules, Lombok conventions, and the **strict Spring Modulith + 3-layer internal architecture** applied across `apps/backend`.

---

## Formatting and tooling standards

| Area                                                 | Policy                                                                                            | Enforcement                                                      |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Java                                                 | Google Java Style, 2 spaces, 100-column target, explicit imports (no wildcards), 1 top-level type | `google-java-format` 1.35.0 on JDK 25 (`scripts/java-format.sh`) |
| TypeScript, JavaScript, Angular templates, CSS, SCSS | 2 spaces, 100-column target, single quotes (JS/TS), semicolons, trailing commas                   | Prettier 3.6.2 (pnpm lockfile)                                   |
| JSON, YAML, XML, Markdown                            | 2 spaces, preserve prose wrapping, valid Mermaid                                                  | Prettier (pinned XML plugin for POM/Android XML)                 |
| Kotlin and SQL                                       | 4 spaces (Kotlin 120 target). SQL uppercase keywords, `snake_case`, explicit joins                | EditorConfig and review                                          |
| Repository                                           | UTF-8, LF, final newline, no trailing spaces except Markdown breaks                               | `.editorconfig`, `.gitattributes`                                |

- Do not enable a second Java formatter (such as Spring JavaFormat) on save in VS Code.
- **Lombok** is configured and verified in `apps/backend/pom.xml` (`provided`, managed by Spring Boot `4.2.1` parent) with `maven-compiler-plugin` `annotationProcessorPaths` on JDK 25. Use `@RequiredArgsConstructor` and `@Slf4j` where they reduce boilerplate clearly; keep Java `record`s for immutable boundary data and constructor injection for dependencies.
- **Persistence:** MovieRecord uses `spring-boot-starter-jdbc`, PostgreSQL, and Flyway SQL migrations (not JPA). Apply the same encapsulation and immutability rules to JDBC repositories and row records.
- **Error handling direction:** Incrementally migrate endpoints from raw `ResponseStatusException` toward centralized `@RestControllerAdvice` returning RFC 7807/9457 `ProblemDetail` payloads with stable error codes. Never leak stack traces, secrets, or absolute paths.

---

## Spring Modulith architecture and 3-layer package standard

MovieRecord runs **Spring Boot 4.2.1** with **Spring Modulith 2.2.0** (`spring-modulith-bom`) on **JDK 25**. Because `MovieRecordApplication` uses explicit `@Import` registration (rather than blind component scanning), it is annotated with `@Modulithic`.

> [!IMPORTANT]
> **Spring Modulith enforcement:** Every backend change must preserve direct feature modules under `kalfilla.movierecord`, public contracts/events at each module root, 3-layer `internal/{controller,service,repository,config}` encapsulation, downward dependencies (`controller → service → repository`), and a passing `ModulithArchitectureTest`.

### Strict rules

1. **Package-by-feature root modules**: Every domain module lives directly under `kalfilla.movierecord`. Never create global technical root packages (`controllers`, `services`, `repositories`, `models`).
2. **Module root = public API only**: Only place `package-info.java` (`@ApplicationModule`), explicit module registration (`*Module.java`), public service interfaces, contract DTOs, and domain event `record`s at the module root (or in subpackages explicitly marked `@NamedInterface`).
3. **Standard 3-layer `internal/` structure**: Place all implementations inside `internal/` with package-private visibility whenever possible:
   - `internal/controller/` — Thin `@RestController`s and HTTP Request/Response `record` DTOs.
   - `internal/service/` — Service implementations, business logic, and internal domain models/commands.
   - `internal/repository/` — Persistence repositories (`JdbcTemplate`/JDBC), external client adapters (e.g., Keycloak Admin Client), and persistence row/snapshot models.
   - `internal/config/` — Optional module-specific Spring configuration, `@ConfigurationProperties`, and OpenAPI wiring.
4. **Strict dependency direction**: Within each module, dependencies flow **controller → service → repository**. A repository must never import controller DTOs; controllers map service/public types to HTTP responses.
5. **Decoupled cross-module communication**:
   - Prefer **asynchronous domain events** defined as immutable Java `record`s at the emitter's module root (never persistence entities) and consumed via `@ApplicationModuleListener` (Outbox / Event Publication Registry when persistence is enabled; requires an explicit schema decision before adding `event_publication`).
   - When synchronous calls across modules are needed, declare them explicitly in `package-info.java` using `@ApplicationModule(allowedDependencies = { ... })`.
   - Zero cyclic dependencies; never import another module's `internal/` classes.
6. **Automated verification**:
   - Keep `ModulithArchitectureTest` (`ApplicationModules.of(MovieRecordApplication.class).verify()`) passing on every change.
   - Prefer `@ApplicationModuleTest` for isolated module integration tests over full `@SpringBootTest`.
   - Spring Modulith verification complements—and does not replace—Spring context tests for `@ConditionalOn*` feature activation flags.

### Current module dependency graph

```mermaid
flowchart LR
  features["features\n(Type.OPEN)"]
  security["security\n(Type.OPEN)"]
  storage["storage\n(/api/v1/storage, /agent)"]
  jobs["jobs\n(/api/v1/jobs, /circuit-breakers)"]
  catalog["catalog\n(/api/v1/catalog)"]
  viewer["viewer\n(/api/v1/viewer)"]
  manager["manager\n(/api/v1/manager)"]

  storage --> features
  storage --> security
  jobs --> features
  jobs --> security
  catalog --> features
  catalog --> security
  viewer --> features
  viewer --> security
  manager --> features
  manager --> security
  manager --> jobs
```

### Current backend layout (`apps/backend/src/main/java/kalfilla/movierecord/`)

> **Rule (Option A — approved):** Keep **one `@RestController` per resource** and **domain-scoped `/api/v1/<domain>/*` routes**. Never create god controllers (such as grouping storage, jobs, catalog, or viewer endpoints under `/api/v1/manager`). Centralize cross-module error handling and auth abstractions (`ApiException`, `IdentityVerifier`, `GlobalProblemDetailHandler`) in `kalfilla.movierecord.security` (`@ApplicationModule(type = Type.OPEN)`).

```text
kalfilla/movierecord/
├── MovieRecordApplication.java          # @Modulithic + @SpringBootConfiguration + explicit @Import
├── features/                            # @ApplicationModule(type = Type.OPEN)
│   ├── package-info.java
│   ├── FeatureCondition.java
│   └── ConditionalOn*.java
├── security/                            # @ApplicationModule(type = Type.OPEN)
│   ├── package-info.java
│   ├── SecurityModule.java
│   ├── ApiException.java                # Shared domain exception -> ProblemDetail
│   ├── IdentityVerifier.java            # Shared auth contract (implemented by manager)
│   └── GlobalProblemDetailHandler.java  # @RestControllerAdvice(basePackages = "kalfilla.movierecord")
├── storage/                             # @ApplicationModule(allowedDependencies = {"features", "security"})
│   ├── package-info.java
│   ├── StorageModule.java
│   ├── StorageCatalog.java              # Public service interface
│   ├── StorageRoot.java                 # Public record
│   ├── StorageEntry.java                # Public record
│   ├── StorageRootsResult.java          # Public record
│   └── internal/
│       ├── config/StorageApiConfig.java
│       ├── controller/{StorageRootsController,StorageUnitsController,
│       │               StorageAgentsController,AgentProtocolController,
│       │               StorageEntriesResponse,StorageRootsResponse}.java
│       ├── service/{StorageCatalogService,StorageDomainService}.java
│       └── repository/{MockStorageRepository,MockStorageSnapshot,StorageDomainRepository}.java
├── jobs/                                # @ApplicationModule(allowedDependencies = {"features", "security"})
│   ├── package-info.java
│   ├── JobsModule.java
│   ├── JobProcessType.java              # Public enum (9 prototype processes)
│   ├── ProcessCircuitBreakerRegistry.java # Public CLOSED/OPEN/HALF_OPEN registry
│   └── internal/
│       ├── controller/{JobsController,NormalizationController,CircuitBreakersController}.java
│       ├── service/JobsService.java
│       └── repository/JobsRepository.java
├── catalog/                             # @ApplicationModule(allowedDependencies = {"features", "security"})
│   ├── package-info.java
│   ├── CatalogModule.java
│   └── internal/
│       ├── controller/{MastersController,LibrariesController,CollectionsController}.java
│       ├── service/CatalogService.java
│       └── repository/CatalogRepository.java
├── viewer/                              # @ApplicationModule(allowedDependencies = {"features", "security"})
│   ├── package-info.java
│   ├── ViewerModule.java
│   └── internal/
│       ├── controller/{ViewerProfilesController,ViewerMediaController}.java
│       ├── service/ViewerService.java
│       └── repository/ViewerRepository.java
└── manager/                             # @ApplicationModule(allowedDependencies = {"features", "security", "jobs"})
    ├── package-info.java
    ├── ManagerModule.java
    └── internal/
        ├── config/{ManagerDevSeedConfig,ManagerOpenApi,ManagerPage,ManagerProperties}.java
        ├── controller/{AvatarController,AvatarRequest,PreferencesController,PreferencesResponse,
        │               ProfileController,ProfileResponse,SystemHealthController,SystemHealthResponse,
        │               UsersController,CreateUserRequest,UpdateUserRequest,
        │               UserResponse,UsersResponse,PageInfo}.java
        ├── service/{AvatarService,ManagerIdentity,ManagerUsersService,
        │            SystemHealthService,UserPreferences,UserPreferencesService}.java
        └── repository/{AvatarRepository,DirectoryUser,KeycloakUsersClient,
                        SystemHealthProbeRepository,UserPreferencesRepository,UsersDirectory}.java
```

### Planned future module

- **`runner`**: Background worker process invoking `storage`, FFprobe/MediaInfo inspection, and approved file operations (without web controllers).

> [!TIP]
> **Where POJOs and `record`s belong:** Keep public contracts and domain events at `<module>/` root, HTTP Request/Response DTOs in `internal/controller/`, internal domain models/commands in `internal/service/`, and persistence rows/snapshots/adapter models in `internal/repository/`.

### POJO / `record` placement summary

| Location               | What belongs here                                                      |
| ---------------------- | ---------------------------------------------------------------------- |
| `<module>/` (root)     | Public cross-module service interfaces, contract DTOs, event `record`s |
| `internal/controller/` | HTTP Request/Response `record` DTOs                                    |
| `internal/service/`    | Internal domain models, commands, and paged service results            |
| `internal/repository/` | Persistence rows, snapshots, and external adapter models               |

---

## References

- [Spring Modulith reference](https://docs.spring.io/spring-modulith/reference/)
- [Google Java Style](https://google.github.io/styleguide/javaguide.html) and [google-java-format](https://github.com/google/google-java-format)
- [Angular style guide](https://angular.dev/style-guide) and [Prettier options](https://prettier.io/docs/options)
