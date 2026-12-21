---
title: Decisions & Register
area: governance
status: active
tags:
  - movierecord
  - decisions
  - adr
  - architecture
---

# MovieRecord decisions and register

> [!NOTE]
> **Status legend:** `Approved` = confirmed product owner direction; `Implemented` = present in the checkout; `Proposed` = design direction pending implementation or final sign-off; `Deferred` = intentionally postponed. No production services are provisioned on KALSERVER yet.

## Decision register

| Area          | Decision / direction                                                                                                                                                       | Status      | Open decision or validation                                                                      |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------ |
| Delivery      | Manager first (discovery, inventory, normalization, users), then web viewer, then Android TV.                                                                              | Approved    | Choose viewer placement (inside Manager SPA vs separate client).                                 |
| Agent harness | Tool-agnostic `.agents/plugins/movierecord/` Markdown plugin (Antigravity-compatible) with 6 specialist roles (`reviewer` read-only). Replaced `.codex/`.                  | Implemented | Validate live subagent delegation inside target clients.                                         |
| Backend stack | Single Java 25 / Spring Boot 4.2.0 / **Spring Modulith 2.2.0** app under `kalfilla.movierecord` with `@Modulithic` and explicit `@Import` registration.                    | Implemented | Add `@ApplicationModuleTest` slices and `@Conditional` context tests.                            |
| Package style | Direct feature modules (`features`, `storage`, `manager`, `tv`; planned `catalog`, `jobs`, `runner`). Public root API + `internal/{controller,service,repository,config}`. | Implemented | Extract domain events + `@ApplicationModuleListener` when `jobs` arrives.                        |
| Formatting    | `google-java-format` 1.35.0 (not Spring JavaFormat), explicit imports, Prettier 3.6.2 (2-space, XML plugin).                                                               | Implemented | Add `angular-eslint` and dedicated Kotlin/SQL linters later.                                     |
| Lombok        | Configured in `apps/backend/pom.xml` (`provided`, managed by Spring Boot 4.2.0) with `annotationProcessorPaths` on JDK 25; records for immutable DTOs.                     | Implemented | Keep usage focused on constructor injection (`@RequiredArgsConstructor`) and logging (`@Slf4j`). |
| Persistence   | PostgreSQL 17, `spring-boot-starter-jdbc`, Flyway (`V1__initial_schema.sql`, `V2__manager_avatar.sql`), Spring Data `Pageable`/`PagedModel`.                               | Implemented | Reconcile forward-only V1+ history; prove scoped pagination & performance.                       |
| Config        | Common `application.yaml`, dev `application-dev.yaml`, external overrides for production. Dev passwords fixed for local-only use.                                          | Implemented | Externalize all production secrets on KALSERVER.                                                 |
| Storage       | Read-only `storage` module (`MockStorageRepository` / `StorageCatalogService`) over Git-ignored `tests/mockdata-filesystem.json` strictly as text.                         | Implemented | Real local/removable/UNC discovery, quota checks, staging, and host agent.                       |
| Identity      | External Keycloak 26.4.7, OIDC + PKCE, stateless JWT validation (`RS256`), delegated Manager user admin, separate read-only profile preview.                               | Implemented | Browser token renewal, audited impersonation, and password recovery.                             |
| Clients       | Angular standalone workspace (`apps/web`), `en`/`es`/`ca`, Starfield A+C layout, Cascadia Code, dark/light/system themes. Kotlin TV receiver prototype.                    | In progress | Component library choice (Material/CDK, PrimeNG, CoreUI, custom CDK).                            |
| Jobs & AI     | Durable PostgreSQL jobs, atomic leases, fencing, WebSockets + REST reconcile. Optional local Ollama/Spring AI only; AI output untrusted.                                   | Proposed    | Benchmark trusted SpEL vs Java predicates. LiteLLM & Kubernetes excluded.                        |
| Deployment    | KALSERVER target: WSL2, Docker Engine, Compose, Portainer CE. `.devcontainer/compose.yaml` is development only. No Docker socket exposure.                                 | Approved    | Verify unattended Windows reboot, WSL/Docker recovery, and DB restore.                           |

## Key architectural rationales

- **Balanced Spring Modulith granularity**: `storage` is extracted as a reusable domain module (like a shared internal library) so both `manager` (API) and the future `runner` (background worker) call `StorageCatalog` without duplicating logic or importing `internal/` classes. Module roots expose only public contracts and events; `internal/` uses the standard 3-layer `controller` / `service` / `repository` split with strict downward dependencies.
- **Dev Container trust and mounts**: Host CAs are filtered into a validated read-only export (`~/.cache/movierecord/devcontainer-ca/public`) before Docker builds and mounted read-only at runtime alongside Java's custom truststore. `~/.ssh` and `~/.npmrc` are mounted read-only; `~/.m2` and pnpm state are writable shared mounts. All Codex-specific mounts, env vars, ports (`1455`/`1457`), and extensions were removed.
- **Library publishing**: Separate works, editions, versions, physical files, and tracks. Publish immutable library membership revisions (pinned inclusions then exclusions, atomic pointer switch). Enforce current profile grants on counts, suggestions, artwork, details, downloads, and playback.
- **Device enrollment (TV)**: Development slice uses custom code pairing with hashed tokens in PostgreSQL. Production target uses OAuth Device Authorization (RFC 8628), WebSockets, monotonic command sequence, and short-lived playback tickets.
- **No Kubernetes or LiteLLM**: Explicitly excluded to keep KALSERVER domestic operations simple and maintainable.

## Reconciled contradictions

| Earlier source conflict                             | Resolution                                                                                               |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Single packaged `application.yaml` with no profiles | Superseded by common `application.yaml` + `application-dev.yaml` + external production overrides.        |
| Spring JavaFormat & JPA in source Spring guide      | Overridden: MovieRecord uses `google-java-format` 1.35.0 and `spring-boot-starter-jdbc` with Flyway.     |
| Lombok listed as "pending setup" in older docs      | Reconciled: Lombok is implemented and verified on JDK 25 in `apps/backend/pom.xml`.                      |
| Spring Modulith listed as "pending setup"           | Reconciled: Spring Modulith 2.2.0 is activated with `@Modulithic` and `ModulithArchitectureTest`.        |
| Codex-only `.codex/` governance and Dev Container   | Superseded by generic `.agents/plugins/movierecord/` harness and cleaned `.devcontainer/` configuration. |
| "Pre-V1 consolidated schema" vs existing `V1`/`V2`  | `V1__initial_schema.sql` and `V2__manager_avatar.sql` already exist; maintain forward-only history.      |
| Light/dark only vs dark/light/system themes         | Current Manager direction supports dark (default), light, and system themes.                             |
| Documentation split across 25+ overlapping files    | Consolidated into 8 master documents under `docs/`.                                                      |

## Historical source note

The December 16 inception export (`ChatGPT-MovieRecord-20261217-1302.md`) and original Spanish Spring guide (`guia-estilo-arquitectura-spring.md`) were consolidated into the 8 master documents under `docs/`. Key diagrams (system context, domain ER, libraries ER, capability resolver, job state machine, discovery/normalization flows, KALSERVER topology, and Modulith dependency graph) are preserved as Mermaid in [product.md](product.md), [architecture.md](architecture.md), and [engineering.md](engineering.md).
