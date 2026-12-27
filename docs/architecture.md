---
title: Architecture
area: architecture
status: active
tags:
  - movierecord
  - architecture
  - spring-modulith
  - angular
  - agent
---

# MovieRecord — Real Architecture

## System Overview

```mermaid
flowchart LR
  User["Browser (Manager + Viewer)"] -->|HTTPS / OIDC PKCE| Nginx["NGINX Reverse Proxy (4200)"]
  Nginx --> SPA["Angular 22.3 + PrimeNG v22\nTailwind CSS v4 (MovieRecord)"]
  Nginx --> API["Spring Boot 4.2.1\nSpring Modulith 2.2.0 (Java 25)"]
  Nginx --> KC["Keycloak 26.4.7 (RS256)"]
  API --> PG["PostgreSQL 17\nJDBC + Flyway V1–V11"]
  Agent["Local Discovery Agent\nJava 25 + Javalin (4820) + Swing/FlatLaf"] -->|Outbound HTTPS pair/heartbeat| API
```

## Components & Stack

### 1. Manager SPA (`apps/web/`)

- **Stack:** Angular `22.3.4` (standalone, zoneless), **PrimeNG `22.1.6` (Community)**, **`@primeuix/themes` `3.1.1`**, **`primeicons` `8.1.0`**, **Tailwind CSS `4.3.5`**, **`tailwindcss-primeui` `0.6.1`**, `oidc-client-ts` `3.5.0`, TypeScript `6.0.x` (pinned `<6.1` per `@angular/compiler-cli` peerDep).
- **Theme & Token Bridge:** `styles/movierecord-tokens.css` (1:1 copy of frozen `prototypes/layout/tokens.css`, all 9 themes + `system` + density v3) + `core/theme/movierecord.preset.ts` (`MovieRecordPreset`) mapping PrimeNG `--p-*` semantic tokens to `--mr-*`.
- **Runtime PrimeUI License:** `main.ts` fetches `/api/v1/manager/config` before bootstrap and passes `primeUiLicense` (from `MR_PRIMEUI_LICENSE` env var, never in Git) into `providePrimeNG(...)`.
- **Design System Vertical:** Lazy route `/manager/design-system` guarded by `designSystemGuard` (`movierecord-user-admin` or `movierecord-dev`), linking directly to `https://primeng.org/...` upstream docs.

### 2. Backend (`apps/backend/`)

- **Stack:** Java `25`, **Spring Boot `4.2.1`**, **Spring Modulith `2.2.0`**, **Springdoc OpenAPI `3.3.0`**, PostgreSQL 17 (`spring-boot-starter-jdbc` + Flyway `V1`–`V11`), Keycloak Admin Client `26.0.13`, Lombok, RFC 9457 `ProblemDetail` (`GlobalProblemDetailHandler` + `ApiException` in `kalfilla.movierecord.security`).
- **Web Server & Low-RAM Profile:** Embedded **Tomcat 11** with Java 25 virtual threads (`spring.threads.virtual.enabled: true`), bounded Tomcat settings (`max-connections: 512`, `accept-count: 50`, `threads.max: 32`, `threads.min-spare: 4`), and modest HikariCP pool (`maximum-pool-size: 5`, `minimum-idle: 1`). Self-hosted production JVM flags (`deploy/compose.prod.yaml`): `-XX:+UseCompactObjectHeaders`, `-XX:MaxRAMPercentage=70.0`, and `-XX:MaxHeapFreeRatio=30 -XX:MinHeapFreeRatio=15`.
- **Active Modules (Option A — 7 sibling modules, 1 `@RestController` per resource, no god controllers):**
  - `features` (`Type.OPEN`): `@ConditionalOn*` feature flags.
  - `security` (`Type.OPEN`): `ApiException`, `IdentityVerifier`, `GlobalProblemDetailHandler`.
  - `storage`: `/api/v1/storage/roots`, `/api/v1/storage/units`, `/api/v1/storage/agents` (including pairing tokens), `/api/v1/agent/*`.
  - `jobs`: `/api/v1/jobs`, `/api/v1/jobs/normalization`, `/api/v1/circuit-breakers` (exposes `JobProcessType` + `ProcessCircuitBreakerRegistry` at root).
  - `catalog`: `/api/v1/catalog/masters`, `/api/v1/catalog/libraries`, `/api/v1/catalog/collections`.
  - `viewer`: `/api/v1/viewer/profiles`, `/api/v1/viewer/items`.
  - `manager`: `/api/v1/manager/{config,me,users,system-health}` (`tv` completely removed; `V4__remove_tv_tables.sql` drops `televisions`).
  - Planned: `runner`.
- **User Preferences:** Stored as JSONB on `manager_user`, validated by safe lowercase identifier pattern (`^[a-z0-9][a-z0-9_-]{0,63}$`) with **no hardcoded enum allowlists**, honoring master/UI values directly and migrating legacy `comfy → compact` on read/write.

### 3. Local Discovery Agent (`apps/agent/` — implemented v1)

- **Stack:** **Java 25** sharing one core service layer (`AgentConfig`, `AgentConfigStore` POSIX `0600`, `AgentBackendClient`) across two local UIs:
  - **Javalin** loopback REST API + embedded dark MovieRecord Web SPA (`127.0.0.1:4820`) for browser-based pairing, `allowed_roots`, safety switch (`allow_mutations = false`), config export, heartbeat, and logs (loopback Host/Origin CSRF checks).
  - **Swing + FlatLaf** desktop/tray UI (guarded against `UnsatisfiedLinkError | HeadlessException` on headless Linux).
- **Config & Packaging:** `CLI > MR_AGENT_* > agent.ini > defaults`, Windows (`build-installer.ps1` `.msi`/`.exe`) and Linux (`build-installer.sh` + `systemd --user`) `jpackage` packaging scripts under `apps/agent/packaging/`, shaded JAR built via `maven-shade-plugin:3.6.0`.
- **Security:** Outbound-only HTTPS pairing & heartbeat against `storage` (`POST /api/v1/agent/pair`, `POST /api/v1/agent/heartbeat`), SHA-256 hashed pairing tokens (`V11__agent_pairing_and_tokens.sql`, 15-min TTL, atomic redemption), revocable tokens, read-only by default, and `realpath` symlink containment (`AgentCoreService.resolveContainedPath`).

### 4. Self-Hosted Deployment Topology (`Dockerfile`, `Dockerfile.web`, `deploy/`)

- **Container builds:** `Dockerfile` (backend JAR + `ffmpeg`/`mediainfo`/`curl`, non-root `10001:10001`, healthcheck) and `Dockerfile.web` (multi-stage Angular 22 build → `nginx:1.27-alpine` with `deploy/nginx.prod.conf`).
- **Compose stack:** `deploy/compose.prod.yaml` wires `db` (PostgreSQL 17), `keycloak` (`start --import-realm` with `deploy/keycloak/movierecord-realm.prod.json`), `backend`, `nginx`, and optional `ollama` (`profiles: [ai]`), with zero Docker socket exposure.
- **Automation:** `scripts/install-local.sh` / `.ps1` (one-command local install), `scripts/deliver.sh` (multi-component release bundle + checksums), and `scripts/db-backup-restore.sh` (PostgreSQL backup/restore). See [deployment.md](deployment.md).

## Lessons Learned (Prototype → Real SPA)

1. **Tailwind CSS v4 + Angular:** Global stylesheet **must** be plain `.css` (`src/styles.css`), not `.scss`, to avoid Dart Sass `@import` deprecation warnings.
2. **PrimeNG v22 API:** Theme preset uses `contrastColor` (not `inverseColor`) and requires a registered `license` key via `providePrimeNG({ license })` even for the free Community tier (solved via `MR_PRIMEUI_LICENSE` runtime config).
3. **No hardcoded preference enums:** Backend validation must enforce safe identifier format/bounds rather than hardcoding theme/density lists, so UI and future master data evolve freely.
4. **TypeScript peerDep boundary:** Angular `22.3.x` requires TypeScript `>=6.0 <6.1`; do not jump to TS 7.x prematurely.
5. **No mixed UI libraries:** Keep `apps/web` strictly on PrimeNG v22 + Tailwind v4 (never mix `@angular/material`, `@openng/optimus-ui`, or Bootstrap).
