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
  Nginx --> SPA["Angular 22.3 + PrimeNG v22\nTailwind CSS v4 (Starfield)"]
  Nginx --> API["Spring Boot 4.2.1\nSpring Modulith 2.2.0 (Java 25)"]
  Nginx --> KC["Keycloak 26.4.7 (RS256)"]
  API --> PG["PostgreSQL 17\nJDBC + Flyway V1–V4"]
  Agent["Local Discovery Agent (V1)\nJava 25 + Javalin (4820) + Swing/FlatLaf"] -->|Outbound HTTPS lease poll| API
```

## Components & Stack

### 1. Manager SPA (`apps/web/`)

- **Stack:** Angular `22.3.4` (standalone, zoneless), **PrimeNG `22.1.6` (Community)**, **`@primeuix/themes` `3.1.1`**, **`primeicons` `8.1.0`**, **Tailwind CSS `4.3.5`**, **`tailwindcss-primeui` `0.6.1`**, `oidc-client-ts` `3.5.0`, TypeScript `6.0.x` (pinned `<6.1` per `@angular/compiler-cli` peerDep).
- **Theme & Token Bridge:** `styles/starfield-tokens.css` (1:1 copy of frozen `prototypes/layout/tokens.css`, all 9 themes + `system` + density v3) + `core/theme/starfield.preset.ts` mapping PrimeNG `--p-*` semantic tokens to `--mr-*`.
- **Runtime PrimeUI License:** `main.ts` fetches `/api/v1/manager/config` before bootstrap and passes `primeUiLicense` (from `MR_PRIMEUI_LICENSE` env var, never in Git) into `providePrimeNG(...)`.
- **Design System Vertical:** Lazy route `/manager/design-system` guarded by `designSystemGuard` (`movierecord-user-admin` or `movierecord-dev`), linking directly to `https://primeng.org/...` upstream docs.

### 2. Backend (`apps/backend/`)

- **Stack:** Java `25`, **Spring Boot `4.2.1`**, **Spring Modulith `2.2.0`**, **Springdoc OpenAPI `3.3.0`**, PostgreSQL 17 (`spring-boot-starter-jdbc` + Flyway `V1`–`V4`), Keycloak Admin Client `26.0.13`, Lombok, RFC 9457 `ProblemDetail`.
- **Web Server & Low-RAM Profile:** Embedded **Tomcat 11** with Java 25 virtual threads (`spring.threads.virtual.enabled: true`), bounded Tomcat settings (`max-connections: 512`, `accept-count: 50`, `threads.max: 32`, `threads.min-spare: 4`), and modest HikariCP pool (`maximum-pool-size: 5`, `minimum-idle: 1`). Planned KALSERVER JVM flags: `-XX:+UseCompactObjectHeaders`, explicit heap cap (`-Xmx256m`–`384m` or `-XX:MaxRAMPercentage=70.0`), and `-XX:MaxHeapFreeRatio=30 -XX:MinHeapFreeRatio=15`.
- **Active Modules:** `features`, `storage`, `manager` (`tv` completely removed; `V4__remove_tv_tables.sql` drops `televisions`). Planned: `catalog`, `jobs`, `runner`.
- **User Preferences:** Stored as JSONB on `manager_user`, validated by safe lowercase identifier pattern (`^[a-z0-9][a-z0-9_-]{0,63}$`) with **no hardcoded enum allowlists**, honoring master/UI values directly and migrating legacy `comfy → compact` on read/write.

### 3. Local Discovery Agent (`apps/agent/` — planned V1)

- **Stack:** **Java 25** sharing one core service layer across two local UIs:
  - **Javalin** loopback web UI (`127.0.0.1:4820`) for browser-based pairing, `allowed_roots`, safety switch (`allow_mutations = false`), and job logs.
  - **Swing + FlatLaf** desktop/tray UI for native window status and quick controls.
- **Security:** Outbound-only HTTPS polling to the backend (`POST /api/v1/jobs/claim`), revocable `.ini` token, read-only by default.

## Lessons Learned (Prototype → Real SPA)

1. **Tailwind CSS v4 + Angular:** Global stylesheet **must** be plain `.css` (`src/styles.css`), not `.scss`, to avoid Dart Sass `@import` deprecation warnings.
2. **PrimeNG v22 API:** Theme preset uses `contrastColor` (not `inverseColor`) and requires a registered `license` key via `providePrimeNG({ license })` even for the free Community tier (solved via `MR_PRIMEUI_LICENSE` runtime config).
3. **No hardcoded preference enums:** Backend validation must enforce safe identifier format/bounds rather than hardcoding theme/density lists, so UI and future master data evolve freely.
4. **TypeScript peerDep boundary:** Angular `22.3.x` requires TypeScript `>=6.0 <6.1`; do not jump to TS 7.x prematurely.
5. **No mixed UI libraries:** Keep `apps/web` strictly on PrimeNG v22 + Tailwind v4 (never mix `@angular/material`, `@openng/optimus-ui`, or Bootstrap).
