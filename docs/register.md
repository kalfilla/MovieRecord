# Decision register

This register distinguishes product direction from implemented software. Read decisions.md, runtime.md, paging.md and backlog.md for details.

| Area       | Adopted direction                                                                                                                                    | Open decision or validation                                                                               |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Repository | Single public-ready repository, Markdown, Mermaid, Codex roles, separate web and backend Dev Containers                                              | Publication requires explicit approval. Issues optional.                                                  |
| Runtime    | Compose, NGINX, Java Spring Boot and Modulith. One executable, selectable API, scheduler and runners. One application.yaml with external overrides.  | Maven assembly, Windows-native runner packaging and restart tests                                         |
| Storage    | Explicit read-only mounts initially, relative paths and stable location IDs. Configurable local, removable and UNC providers.                        | Host agent deferred. Verify SMB quotas, aliases, sidecars and migration recovery.                         |
| Data       | PostgreSQL, JSONB extensions, Flyway SQL, Spring Data Pageable and stable PagedModel                                                                 | Prove scoped pagination and performance.                                                                  |
| Workflow   | Persistent asynchronous jobs for expensive work, runner matching, live capabilities, approved rules, preview before file changes                     | Benchmark trusted SpEL and Java. No arbitrary expression execution.                                       |
| Catalog    | Film, series, anime, documentaries and games. Collections plus published revision memberships, pinned exceptions and independent search permissions. | Metadata licensing, alternate numbering and refresh approval defaults                                     |
| Identity   | External Keycloak, OIDC with PKCE, stateless resource API. Audited account impersonation and separate read-only profile preview.                     | Verify end-to-end delegation. Embedded provider deferred.                                                 |
| Clients    | Angular administration and catalog, localized en/es/ca. WebSockets and REST reconciliation. Kotlin TV receiver built.                                | External VLC versus embedded, range playback, remote controls and resume need hardware tests.             |
| Design     | Original logo, Cascadia Code, dark default, light alternative. A+C with normal and compact density and a collapsible sidebar.                        | Validate the TV simulation on hardware. Angular Material/CDK, PrimeNG/Sakai and CoreUI remain candidates. |
| Extensions | AI suggestions and language detection optional. Core operations must work offline.                                                                   | Spring AI candidate. Python agents, read-only MCP and browser emulation deferred.                         |

The TV slice has compiled Angular, Spring Boot and Android TV binaries. Catalog, job and inference modules remain design work. See [TV status](tv.md).

The web, backend and orchestrator profiles share a [filtered WSL CA export](development/devcontainers.md#2-wsl-and-host-certificates) for builds and a read-only Compose mount at runtime. This is a development configuration.

The three development profiles share the WSL user's [SSH directory](development/devcontainers.md#ssh) through a read-only bind for direct Git access.

## Accepted host and tooling

The orchestrator Dev Container is the default full-stack workspace while the API evolves. The separate profiles are available for focused checks. See [local workspace](../README.md#local-workspace).

The Manager is the single operator interface for catalog, libraries and user administration. Keycloak remains the identity provider. Delegated account creation, deactivation and password recovery have a product requirement and still need an integration design.

KALSERVER uses WSL2, Docker Engine, Compose and Portainer CE as the target. Kubernetes is excluded. Develop with VS Code and Codex. The main conversation coordinates project subagents. Per-account TV enrollment by code and playback on a selected TV are required. See [TV](tv.md) for implementation status.
