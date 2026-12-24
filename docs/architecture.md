---
title: MovieRecord Architecture
area: architecture
status: active
tags:
  - movierecord
  - architecture
  - domain
  - runtime
  - deployment
  - kalserver
---

# MovieRecord architecture

MovieRecord is a single modular Java application (`kalfilla.movierecord`) verified by **Spring Modulith**, paired with an Angular web application (`apps/web`), PostgreSQL with Flyway, and Keycloak OIDC. Clients reuse shared catalog, access, and job contracts while evolving independently.

## System context

```mermaid
flowchart LR
  Operator["Operator"] --> Manager["Angular Manager"]
  Viewer["Web viewer · later"] --> Edge["NGINX"]
  TV["Android TV · final phase"] --> Edge
  Manager --> Edge
  Edge --> App["MovieRecord · Spring Modulith"]
  App --> IdP["Keycloak · OIDC"]
  App --> DB[("PostgreSQL")]
  App --> Storage["storage module / adapters"]
  Storage --> Roots["Configured media roots"]
  App --> Providers["Optional analysis / AI providers"]
```

---

## Domain and data model

### Conceptual media model

Separate intellectual identity, edition, playable version, and physical files so disconnected drives change availability without losing indexed metadata.

```mermaid
erDiagram
  MEDIA_ITEM ||--o{ EDITION : contains
  EDITION ||--o{ MEDIA_VERSION : has
  MEDIA_VERSION ||--o{ MEDIA_FILE : uses
  STORAGE_VOLUME ||--o{ MEDIA_FILE : stores
  MEDIA_FILE ||--o{ VIDEO_STREAM : contains
  MEDIA_FILE ||--o{ AUDIO_STREAM : contains
  MEDIA_FILE ||--o{ SUBTITLE_STREAM : contains
  MEDIA_ITEM ||--o{ EXTERNAL_METADATA : has
```

### Collections, libraries, and access

Published revisions store immutable membership by reference. JSONB holds typed saved queries and provider extensions.

```mermaid
erDiagram
  PROFILE }o--o{ LIBRARY : accesses
  LIBRARY ||--o{ LIBRARY_REVISION : versions
  LIBRARY_REVISION ||--o{ LIBRARY_ITEM : contains
  LIBRARY_ITEM }o--|| MEDIA_ITEM : references
  LIBRARY ||--o{ LIBRARY_OVERRIDE : defines
  LIBRARY ||--o| SAVED_QUERY : uses
  COLLECTION }o--o{ MEDIA_ITEM : groups
```

### Current physical PostgreSQL schema

Existing Flyway migrations live under `apps/backend/src/main/resources/db/migration/` (`V1__initial_schema.sql`, `V2__manager_avatar.sql`, and `V3__manager_user_preferences.sql`):

- `televisions` (`id` PK, `owner_id`, `label`, `token_hash` UK)
- `manager_film` (`id` PK, `title`, `release_year`)
- `manager_user` (renamed from `manager_avatar` in `V3`: `subject` PK, `avatar`, optional normalized PNG `image`, and `preferences JSONB NOT NULL DEFAULT '{}'::jsonb` constrained to a JSON object)

> [!NOTE]
> **Conceptual vs. physical schema:** The conceptual catalog, library, and job ER models above remain design work. Today's Flyway migrations (`V1__initial_schema.sql`, `V2__manager_avatar.sql`, and `V3__manager_user_preferences.sql`) define `televisions`, `manager_film`, and `manager_user`.

---

## Runtime, activation, and jobs

### Feature activation

Use `application.yaml` for common settings and `application-dev.yaml` for development, with external overrides for deployment. Gate features with dedicated `@ConditionalOn*` meta-annotations under `kalfilla.movierecord.features` and register modules through explicit `@Import` only. Never query DB, hardware, or network inside Spring conditions.

The same image can later run in a worker-only mode by setting:

```dotenv
MOVIERECORD_FEATURES_API_ENABLED=false
MOVIERECORD_FEATURES_WEBSOCKET_ENABLED=false
MOVIERECORD_FEATURES_JOBSUBMISSION_ENABLED=false
MOVIERECORD_FEATURES_SCHEDULER_ENABLED=false
MOVIERECORD_FEATURES_RUNNER_ENABLED=true
SPRING_MAIN_WEBAPPLICATIONTYPE=none
```

### Capability resolution and durable jobs

```mermaid
flowchart LR
  Config["Feature activation"] --> Resolver["Capability resolver"]
  Readiness["Provider / runner readiness"] --> Resolver
  Resource["Resource / device constraints"] --> Resolver
  Grants["Principal and profile grants"] --> Resolver
  Resolver --> UI["Scoped Manager actions"]
  Resolver --> API["Server command validation"]
  API --> Runner["Recheck at execution"]
```

Reads stay synchronous. Expensive commands enqueue durable PostgreSQL jobs with unique idempotency keys, atomic leases, heartbeats, fencing tokens, checkpoints, and per-volume concurrency budgets. Long I/O runs outside database transactions. Authenticated WebSockets carry progress events; REST snapshots reconcile after reconnect.

```mermaid
stateDiagram-v2
  [*] --> Queued
  Queued --> Running
  Queued --> Blocked
  Blocked --> Queued
  Running --> Paused
  Paused --> Queued
  Running --> Completed
  Running --> Failed
  Running --> Cancelling
  Cancelling --> Cancelled
  Failed --> Queued: retry after reconciliation
  Completed --> [*]
  Cancelled --> [*]
```

---

## API contracts: pagination and providers

### Pagination (`Pageable` / `PagedModel`)

Example: `GET /api/v1/jobs?page=0&size=20&sort=createdAt,desc&sort=id,desc`

- Bind Spring Data `Pageable`; enforce bounded page size, allowlisted sort fields, and a unique tie-breaker.
- Apply profile scope identically to counts and content.
- Map domain items to DTOs with `Page.map` and return `org.springframework.data.web.PagedModel<>(page)` or `VIA_DTO` serialization (avoid leaking `PageImpl` internals).
- Page indices are **0-based on the wire** and **1-based in the UI**.

### Provider boundary (design contract)

Provider configuration expresses intent; only register capabilities after runtime readiness checks.

| Capability        | Initial provider                                  | Optional adapter                                  |
| ----------------- | ------------------------------------------------- | ------------------------------------------------- |
| `media.inspect`   | FFprobe process (structured JSON)                 | MediaInfo CLI or Python runner (`PyMediaInfo`)    |
| `title.suggest`   | Local parsing + optional catalog matching         | Spring AI with Ollama (local only; no auto-pulls) |
| `speech.identify` | Disabled until a speech provider passes its probe | Independent of text inference                     |

Treat all provider and model output as untrusted data. Never mount personal media into inference services or pass arbitrary shell arguments from untrusted input. LiteLLM is excluded; read-only MCP is deferred.

---

## Deployment target (KALSERVER) and release checklist

Target host: **Windows + WSL2 + Docker Engine + Compose + Portainer CE**.

> [!WARNING]
> **Production vs. development boundary:** `.devcontainer/compose.yaml` is for local development only. No production services are provisioned on KALSERVER yet. Kubernetes and LiteLLM are explicitly excluded, and the Docker socket must never be exposed.

```mermaid
flowchart LR
  Browser[Browser]
  subgraph Server["KALSERVER · planned Compose"]
    Edge["NGINX (SPA + proxy)"]
    Backend["MR-Backend (API + future /stream)"]
    Identity["Keycloak"]
    Database[(PostgreSQL)]
    Media[(Approved media mounts)]
  end
  Browser --> Edge
  Edge -->|"/api"| Backend
  Edge -->|"/auth"| Identity
  Backend --> Database
  Identity --> Database
  Backend -.->|"future read/stream"| Media
```

- Serve Angular through NGINX and proxy `/api` and `/auth`. Keep PostgreSQL, management, and optional inference private.
- Separate persistent config, database, and artwork from disposable cache. Start media mounts read-only; never expose the Docker socket.
- Keep separate databases and owner roles for MovieRecord and Keycloak.

### Release readiness checklist

- [ ] Scope, architecture, and significant decisions recorded in [decisions.md](decisions.md).
- [ ] Formatters, builds, `ModulithArchitectureTest`, unit tests, and integration tests executed and reported.
- [ ] Integrated diff reviewed; high-risk security/data findings resolved or explicitly accepted.
- [ ] Production Compose validated (no hardcoded secrets, no Docker socket, private DB/management).
- [ ] Backup/restore, single Flyway migration owner, health/readiness, and rollback plan verified.
- [ ] Unattended Windows/WSL/Docker reboot recovery and volume availability verified on KALSERVER.
- [ ] Explicit human approval obtained before production deployment or publication.

---

## V6.4 Domain & Local Discovery Client Extension (Proposed)

```mermaid
erDiagram
  STORAGE_AGENT ||--o{ STORAGE_VOLUME : "registers"
  STORAGE_VOLUME ||--o{ LIBRARY_ROOT : "scoped in"
  LIBRARY_ROOT }o--|| DYNAMIC_LIBRARY : "defines"
  MASTER_ACCESS_GROUP }o--o{ DYNAMIC_LIBRARY : "grants"
  MASTER_ACCESS_GROUP }o--o{ USER_ACCOUNT : "assigned to"
  MASTER_SIDECAR_EXTENSION }o--o{ STORAGE_ENTRY : "classifies file_role"
  USER_ACCOUNT ||--o{ COLLECTION : "owns (PRIVATE/SHARED/PUBLIC)"
  COLLECTION ||--o{ COLLECTION_MEMBER : "RO/RW"
  COLLECTION ||--o{ COLLECTION_REVISION : "materializes Rev #N"
  USER_ACCOUNT ||--o{ VIEWER_PROFILE : "owns"
  VIEWER_PROFILE ||--o{ PROFILE_FAVORITE : "bookmarks"
  VIEWER_PROFILE ||--o{ PLAYLIST : "owns (PRIVATE/SHARED/PUBLIC)"
  PLAYLIST ||--o{ PLAYLIST_ITEM : "orders"
  PLAYLIST ||--o{ PLAYLIST_ITEM_WATCH_STATE : "syncs co-watching"
```

- **Local Discovery Client:** outbound-only HTTPS agent configured via a revocable token in a local `.ini` file (optional tiny single-screen local welcome page), `allow_mutations = false` by default, polling `POST /api/v1/jobs/claim` with PostgreSQL atomic leases and monotonic fencing tokens.
- **Unified watch-history reporting:** aggregates personal `profile_watch_state` and shared `playlist_item_watch_state` (admins see all in this domestic app; regular users see their own).
- **Maintenance & report jobs:** `SERIES_GAP_REPORT` (missing episodes tree for `S01+`, `S00`/OVAs informational) and `LOG_PURGE` (configurable retention window for routine job logs; audit logs preserved).
