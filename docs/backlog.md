---
title: Acceptance Backlog
area: delivery
status: active
tags:
  - movierecord
  - backlog
  - tasks
  - manager
---

# Acceptance backlog

> Delivery focus: **Manager SPA (including Online Viewer) + Local Discovery Agent** ([product.md](product.md) · [decisions.md](decisions.md) · [deployment.md](deployment.md)).
> `prototypes/` is frozen as the visual spec. Legacy TV code, `apps/android-tv/`, `scripts/build-tv.sh`, and DB tables (`V4__remove_tv_tables.sql`) were removed. `@angular/material` was replaced by **PrimeNG v22 + Tailwind CSS v4**.

> [!TIP]
> **Obsidian tip:** Standard Markdown checkboxes (`- [ ]` / `- [x]`) work natively with the Obsidian **Tasks** plugin to filter active work by priority or phase.

---

## P0 — Security, AuthZ, Contracts, Core Safety & Repo Hygiene

### Platform, DevOps & Repo Hygiene (P0)

- [x] Untrack `apps/web/test-results/` from Git index (`git rm -r --cached apps/web/test-results/`).
- [x] Remove dead `server` (`profiles: [tv]`) service from `.devcontainer/compose.yaml`, restore explicit read-only `../prototypes` & `../brand` mounts, fix `.dockerignore`, `.prettierrc.json` (`apps/web/src/manager/**/*.html` + `apps/agent/pom.xml`), extend `scripts/java-format.sh` to `apps/agent/src`, and add `test-results/` + `playwright-report/` to `.gitignore`.
- [x] Repair `.github/workflows/quality.yml` (remove dead `examples/*.test.mjs` and `scripts/build-tv.sh`; wire backend, agent, web build, `check-devcontainer-config.py`, `test-devcontainer-ca.sh`, and `check-agents.py`).
- [x] Add `pnpm --filter movierecord-web typecheck` to `.github/workflows/quality.yml`.
- [x] Remove stale `4173` `"MovieRecord TV lab"` & `vscjava.vscode-gradle` from `.devcontainer/devcontainer.json` (keeping `docker-outside-of-docker` enabled for local dev per user decision; self-hosted production stays strictly zero-Docker-socket).
- [x] Recreate `nginx` and `keycloak` containers on the WSL2 host (`docker compose -f .devcontainer/compose.yaml up -d --force-recreate nginx keycloak`) so the tightened read-only mounts (`../prototypes`, `../brand`, no full-repo mount) are active at runtime. Dev ports remain unbound (`4200:4200`, `9080:8080`) per user decision.
- [x] Clean stale root `package.json` (`test` pointing to `examples/*.test.mjs` and `demo` pointing to `prototypes/remote/server.mjs`) and update stale references in `AGENTS.md`, `README.md`, and `docs/README.md`.
- [x] Disable `springdoc.api-docs.enabled` and `springdoc.swagger-ui.enabled` by default in base `apps/backend/src/main/resources/application.yaml` (enable only in `application-dev.yaml` or via explicit env).

### Backend, AuthZ, Error Contract & Security (P0)

- [x] Migrate all remaining raw `ResponseStatusException` throws (`ManagerIdentity`, `ManagerUsersService`, `AvatarService`, `KeycloakUsersClient`, `StorageCatalogService`) to RFC 9457 `ProblemDetail` with stable domain error codes (`StorageApiException` + `ManagerApiException`).
- [x] Add `ApplicationContextRunner` module/gating tests (`StorageModuleTest`) and expand `ManagerModuleContextTest` with fail-closed `ManagerIdentity` tests (missing OIDC issuer / non-HTTPS in production).
- [x] Harden `parseByteRange()` in `ManagerDomainController.streamViewerItem()` to return RFC 9457 `416 Range Not Satisfiable` on malformed or out-of-bounds ranges.
- [x] Add RFC 9110 `Content-Range: bytes */<totalLength>` header on `416` responses, handle multi-range rejection cleanly, and add `X-Content-Type-Options: nosniff` + strict MIME allowlist on media/avatar/subtitle responses.
- [x] Decompose `ManagerDomainController` / `ManagerDomainRepository` into proper `controller → service → repository` layers (`ManagerDomainService`) with immutable `record` DTOs and OpenAPI `@Operation` annotations (zero `Map<String, Object>` responses).
- [x] Fix `KeycloakUsersClient` upward import (`repository → service` for `ManagerApiException`) by moving `ManagerApiException` to module root or a shared error package, and add an automated ArchUnit rule enforcing downward layering.
- [x] Implement OWASP/AuthZ negative test suite (`401`/`403`) across admin endpoints (`DomainAuthzNegativeTest`), `PRIVATE` collection isolation, `ViewerProfile` PIN isolation & lockout (`429 PIN_LOCKED`), and verifying `movierecord-dev` cannot escalate to `movierecord-user-admin`.
- [x] Enforce `owner_subject` + `collection_acl` scoping on `GET /collections`, `POST /collections/{id}/publish`, and `viewer-profiles`; validate `decision` (`approve|reject`) and return `404` on 0-row updates.
- [x] Verify `ManagerDevSeedConfig` is strictly profile-gated (`@Profile("dev")`) and cannot execute or mutate data in non-dev / self-hosted deployments.
- [ ] Verify clean Flyway `V1 → V11` upgrade on an empty PostgreSQL 17 volume (CI/startup gate).
- [x] Add fail-closed JWT & SPA token-boundary unit tests: verify `authInterceptor` attaches Bearer strictly to `/api/v1/` domain routes (never `/config`, never `127.0.0.1:4820` agent, never third parties) and `safeReturnUrl()` blocks `//`, `\`, `javascript:`, and cross-origin URLs (`auth.interceptor.spec.ts` + `manager.models.spec.ts`).
- [x] Add automated secret & synthetic-fixture hygiene gate (`scripts/check-repo-hygiene.py`, wired in CI) rejecting committed credentials, `MR_PRIMEUI_LICENSE`, legacy host names, `tests/mockdata-filesystem.json`, and unsafe Angular XSS sinks.
- [ ] Support `temporary=true` force-change password flag in `KeycloakUsersClient.create()`, prevent admin self-lockout, and add server-side **PIN brute-force rate limiting / lockout** for `KIDS → FULL` switching.
- [ ] Verify log privacy (zero PII `sub`/username, JWTs, PINs, `.ini` tokens, SQL fragments, or host paths in backend/agent/NGINX logs) and persist immutable **security audit trail** for user admin mutations, ACL grant/revoke, PIN failures, agent token lifecycle, and Quarantine unlink.

### Storage, Move, Sidecar & Local Agent Safety (P0)

- [ ] Define versioned **Agent ↔ Backend protocol** & auth: pairing handshake, revocable hashed `.ini` token (`0600` perms on Linux / NTFS ACLs on Windows, redacted from logs/UI), separate agent-token endpoint auth (`/api/v1/agent/**` or `/api/v1/jobs/claim`), ephemeral `Agent A → Agent B` transfer tokens, and **server-side** `allow_mutations = false` enforcement.
- [x] Protect mutating local endpoints on `127.0.0.1:4820` (`POST /api/safety`, `POST /api/heartbeat`, `PUT /api/config`, `POST/DELETE /api/roots`, `POST /api/pair`) against CSRF/DNS-rebinding (`Host`/`Origin` checks), enforce strict `realpath` root containment (`AgentCoreService.resolveContainedPath` with symlink escape unit test), and verify CLI flag parsing (`AgentApplication.java`).
- [ ] Enforce untrusted-data & command-injection safety: **never execute sidecars** (`.nfo`, subtitles, scripts), **sanitize indexed text & redact secrets** before persistence/indexing, and run `ffprobe`/`mediainfo` via arg-array `ProcessBuilder` with zero shell interpolation and bounded timeouts.
- [ ] Block path traversal (`..`), absolute paths, reserved OS filenames (`CON`/`NUL`/etc.), collisions, ambiguous sidecars, and symlink/junction escapes in backend **`planMove()` and normalization**.
- [ ] Enforce **"never format disks"** invariant and backend **`Offline ≠ deleted`** invariant (unreachable mounts never cascade-delete catalog items).

### Viewer, Frontend P0 & Product Decisions

- [ ] Replace full-file in-memory `Blob` buffering in Viewer streaming with bounded `ResourceRegion` / seekable streaming, enforce server-side item authZ & `realpath` containment, and verify **memory bounds, first-byte latency, seek accuracy, and client disconnect/cancellation** on synthetic large media.
- [ ] Sanitize Markdown viewer rendering (currently raw `<pre>` in `viewer.html`), and decide CSP/iframe isolation, explicit opt-in UX, and licensing sign-off for **Nostalgist** (zero automatic ROM execution).
- [x] Fix `Home` role-gating leak: gate `/manager/jobs` and `/manager/libraries` links and admin API calls (`getStorageUnits`, `getJobs`, `getLibraries`) by `auth.isAdmin()`.
- [ ] Complete `en`/`es`/`ca` i18n parity audit (including hardcoded English strings in `system-health.html` and `theme-editor.html`, localized RFC 9457 `ProblemDetail` error codes, Keycloak login theme, and confirm localization scope for `apps/agent/`).
- [x] Add missing `aria-label` (and tooltips) on icon-only buttons in `libraries.html` (approve/reject PRs) and `users.html` (row view/edit/toggle + prev/next pagination).
- [ ] Decide first-administrator bootstrap strategy on an empty installation (controlled backend bootstrap vs one-time console token).

---

## P1 — Core Domain Pipelines, CRUD, UX Parity, Tests & Infra Prerequisites

### Storage Discovery, Normalization, Duplicates & Local Agent (P1)

- [ ] **Independent multi-source discovery**: Scan local, removable, and configured UNC sources independently with partial results, cancellation, timeouts, per-source errors, and **alias / overlapping-root detection**; preview creation of `Películas`, `Series`, and `Anime` on a selected root under a separate explicit write grant.
- [ ] **Offline provenance & searchable metadata**: Preserve original filenames, technical tags, provenance, and sidecar associations searchable offline.
- [ ] **Cross-volume move staging pipeline (Backend + Agent)**: Check **capacity with reserve → copy to staging → `SHA-256` verify → confirm → journal recovery** on crash/interruption (replace `POST /storage/moves` stub).
- [ ] **Normalization engine**: Compare **flat vs per-work layouts** (`Por obra`/`Plano`), prefer **Spanish release titles** with pinned aliases (preserving `One Piece` and `Kimetsu no Yaiba`), and support optional **Kodi-compatible `.nfo` sidecars**.
- [ ] **Duplicate detection pipeline (Backend + DB)**: Hash/fingerprint pipeline separating **exact (`SHA-256`) vs probable** duplicates while preserving **Useful Variants** (cuts, editions, languages).
- [ ] **Server-side Quarantine & verification ladder**: Keep `"never auto-delete"` invariant for automated jobs; require step-up challenge + explicit write grant + audited durable job for manual moves to Quarantine (1-step) and permanent unlink inside Quarantine (double/triple verification).
- [x] **Local Discovery Agent v1 — Configurable Client, Embedded Web SPA, Pairing Protocol (`V11`) & Installer Scripts:**
  - Flyway `V11__agent_pairing_and_tokens.sql` (`agent_pairing_token` + `discovery_agent` config/revocation columns).
  - Admin endpoints (`POST /api/v1/manager/agents/pairing-tokens`, `POST /api/v1/manager/agents/{id}/revoke`) + Agent protocol endpoints (`POST /api/v1/agent/pair`, `POST /api/v1/agent/heartbeat` with SHA-256 `X-Agent-Token`).
  - Non-hardcoded `apps/agent/`: `AgentConfig` + `AgentConfigStore` (`agent.ini` POSIX `0600`, precedence `CLI > env > ini > defaults`), `AgentBackendClient` (`HttpClient`), full loopback API (`/api/status`, `/api/config`, `/api/config/export`, `/api/roots`, `/api/pair`, `/api/safety`, `/api/heartbeat`, `/api/logs` with DNS-rebinding/CSRF protection), and embedded dark MovieRecord Web SPA (`resources/web/`).
  - Manager `Storage → Local Agents` dialog (`+ Register Agent / Installer`, pairing code copy, `movierecord-agent.ini` download, Windows `.msi`/`.exe` installer command, Revoke, link to `http://127.0.0.1:4820`).
  - Shaded fat-JAR (`maven-shade-plugin` → `apps/agent/target/movierecord-agent.jar`), Windows `jpackage` script (`apps/agent/packaging/build-installer.ps1`), Linux `build-installer.sh` (`systemd --user`), and `apps/agent/packaging/README.md`.
- [ ] **Remaining `apps/agent/` v2 items**: Host-side Windows `.msi`/`.exe` build test via `jpackage` + WiX, real chunked filesystem scan ingestion (`STORAGE_SCAN`), `POST /api/v1/jobs/claim` lease polling, `realpath` symlink/junction escape test suite, OS-specific NTFS `.ini` ACLs, and `en`/`es`/`ca` localization for the embedded Web SPA & Swing UI.

### Database (`V10`), Modulith Boundaries, Durable Jobs & CRUD (P1)

- [x] Extract `storage` (including Local Agents & pairing), `jobs` (including `ProcessCircuitBreakerRegistry`), `catalog`, `viewer`, and `security` (`Type.OPEN`) Spring Modulith sibling modules out of `manager` with 1 controller per resource and `/api/v1/<domain>/...` routes (`ModulithArchitectureTest` + 71/71 backend tests PASS). _(Remaining: future `runner` worker module & optional `event_publication` outbox.)_
- [ ] **Flyway `V10` schema evolution**: Immutable `collection_revision` snapshots; widen `viewer_profile.pin_hash` (`VARCHAR(255)` for Argon2id/PBKDF2) + failed-attempt/lockout columns; link `viewer_media_item` to `storage_unit`/`catalog_library`/`catalog_collection`; add `durable_job` operational columns (`payload_json`, `attempt_count`, `max_attempts`, `idempotency_key`, `error_code`, `cancel_requested_at`, `parent_job_id`); add `storage_entry`/`scan_snapshot`, `duplicate_group`/`duplicate_item`, `profile_favorite`, `playlist_item_watch_state`, `storage_move_journal`/`quarantine_entry`/`audit_log`, `catalog_work`/`catalog_item`; add secondary indexes; retire or connect unused `V1` `manager_film`.
- [ ] Migrate list endpoints from unbounded `List<*Row>` to Spring Data `Pageable` / `PagedModel` with bounded page size and allowlisted sort + unique tie-breaker.
- [ ] **Full CRUD APIs** (`409 Conflict` / validation / `404` checks): **Masters** (`CONTENT_TYPE`, `PLATFORM`, `ACCESS_GROUP`, `SIDECAR_EXT`), **Catalog Works / synthetic film metadata** (persisting across restart), **Dynamic Libraries** (no ACLs on libraries), **Collections + Share/ACL** (atomic `Rev #N` switch under concurrent reads), and **Viewer Profiles + Favorites + Shared Playlists** (`playlist_item_watch_state` + **unified watch-history report** across personal history and playlists).
- [ ] **Durable Jobs lifecycle & PostgreSQL 17 concurrency suite**: Cover all **9 prototype job processes** (`STORAGE_SCAN`, `STORAGE_NORMALIZE`, `STORAGE_MOVE`, `DUPLICATE_DETECTION`, `METADATA_ENRICH`, `SERIES_GAP_REPORT`, `LIBRARY_PUBLISH`, `QUARANTINE_PURGE`, `LOG_PURGE`); `POST /jobs`, `GET /jobs/{id}` (parsed `telemetry_json`), `POST /jobs/claim` (`FOR UPDATE SKIP LOCKED` + fencing token), lease heartbeat/expiry/reclaim, `pause`/`cancel`/`retry`; automated tests for **simultaneous DB claims across processes**, **lost leases & stale fencing rejection (`409`)**, **write conflicts**, **idempotency keys**, **per-volume concurrency budgets**, **checkpoint resume**, and **long I/O strictly outside DB transactions**.
- [x] **Circuit Breakers engine (`ProcessCircuitBreakerRegistry`, `CLOSED` / `OPEN` / `HALF_OPEN`)** + `GET /circuit-breakers` & `POST /circuit-breakers/{key}/reset` + unit tests _(remaining: wire into live `Stack Health` UI & future worker runner probes)_:
  - **Per-volume / per-agent** (`STORAGE_SCAN`, `STORAGE_MOVE`, `STORAGE_NORMALIZE`, `DUPLICATE_DETECTION`, `QUARANTINE_PURGE`): trip on consecutive I/O, UNC timeout, offline mount, or quota errors so failing units isolate cleanly without stalling other volumes (`Offline ≠ deleted`).
  - **Per-provider / subprocess** (`METADATA_ENRICH`, `SERIES_GAP_REPORT`): isolate optional local AI (Ollama/Spring AI), external metadata providers, and `ffprobe`/`mediainfo` subprocesses with deterministic fallback.
  - **Infrastructure & maintenance** (`LIBRARY_PUBLISH`, `LOG_PURGE`, `KeycloakUsersClient`, Local Discovery Agent heartbeat/claim): expose breaker state, failure counters, and next retry window in `Stack Health` and job telemetry.
- [ ] **Optional AI outage resilience & deterministic-first boundary**: Handle local Ollama / Spring AI outage without breaking scanning/normalization; keep AI output strictly untrusted with zero write/tool/command authority; require approval before external paid AI or private data transfer.
- [ ] **Real `@ApplicationModuleTest` & remaining `@ConditionalOn*` coverage**: Add true `@ApplicationModuleTest` slices for `storage` and `manager`, and cover disabled components/listeners/scheduled tasks across the other 7 feature annotations (`ConditionalOnInference`, `ConditionalOnJobSubmission`, `ConditionalOnMcp`, `ConditionalOnRename`, `ConditionalOnRunner`, `ConditionalOnScheduler`, `ConditionalOnWebSocket`).
- [ ] **Replace fabricated `SystemHealthService` metrics**: Replace hardcoded CPU/RAM strings and `flatSeries(...)` sparklines with real probes + bounded multi-res in-memory ring buffer (24–48h) + **Prometheus SPI** adapter (zero Docker socket exposure; mark unavailable container metrics honestly).
- [ ] Verify JSONB injection/nesting guards and allowlisted dynamic sort/filter parameters across all repositories.

### Frontend Parity, Shared Kit, Theme Editor & Testing (P1)

- [x] Add tolerant legacy `'comfy'` → `'compact'` normalization in `sanitizePreferences()` (`apps/web/src/manager/core/preferences/preferences.utils.ts`) and remove obsolete TV simulation line from `apps/web/AGENTS.md`.
- [x] Extend `'comfy'` → `'compact'` normalization to `sanitizePreferencesPatch()`, configure web unit test runner (`apps/web/scripts/run-unit-tests.mjs` via `esbuild` + `node:test`, wired in `package.json` + CI), and add baseline `*.spec.ts` suites (`preferences.utils.spec.ts`, `auth.interceptor.spec.ts`, `media-viewer.registry.spec.ts` — 14/14 PASS). _(Remaining: component tests for `BrandLogo` and feature views.)_
- [ ] Build custom Starfield reusable composites in `apps/web/src/manager/shared/` (using native PrimeNG v22 primitives): `DataGrid` (`10/25/50/100`, icon actions), `TreeTable` + Windows natural `Sorter`, `MultiSelect`, `SelectableExplorer` (`storage` & `catalog` variants), `TimeRangePicker`, `TagPicker` (`+` popover & Master confirm for admin), contextual `FilterBar` (with `OR`/`AND` actors/directors, `allowCreate: false`), `FolderTreePicker`, `PreviewDrawer` (compact per-type player), `Stepper`, and `TripleConfirm`.
- [ ] **Storage Hub parity**: TreeSize hierarchical `TreeTable` with proportional bars, interactive Baobab treemap heatmap, Windows natural dirs-first sorting, 4-step guided Storage/Move Wizard (replacing hardcoded `planSafeMove()` toast stub) with technical scan scope + **visual CRON scheduler**, and `Local Agents` pairing UX (`allow_mutations = false` badge).
- [ ] **Job Detail & Normalization Review**: Trigger/filter all 9 prototype job processes (`STORAGE_SCAN`, `STORAGE_NORMALIZE`, `STORAGE_MOVE`, `DUPLICATE_DETECTION`, `METADATA_ENRICH`, `SERIES_GAP_REPORT`, `LIBRARY_PUBLISH`, `QUARANTINE_PURGE`, `LOG_PURGE`), 5-stage stepper drawer, per-unit progress bars, lease/fencing badge, live `.mr-mono` telemetry log, Start/Pause/Cancel/Retry actions, Before→After diff (`Por obra`/`Plano`), Deterministic vs Untrusted AI badges, and Duplicates tab.
- [ ] **Dynamic Libraries Inspector & Builder**: Create/edit modal, drill-in Inspector (no drive letters, no ACLs), typed query filter builder, pinned include/exclude rules, non-sidecar counts, live matching preview, PR detail/diff review, and `TagPicker`.
- [ ] **Collections Share/ACL Modal & History**: Create/edit dialog, `Bibliotecas origen` `MultiSelect`, hierarchical catalog explorer (`selectLeavesOnly: true`, zero drive letters), Share/ACL modal (`PRIVATE`/`SHARED` RO|RW/`PUBLIC`), admin `Owner` filter, and `Rev #N` diff/history view.
- [ ] **Viewer Profiles Editor & Playlists**: Create/edit modal (SVG avatar gallery / initials / upload), `KIDS`/`FULL`, 4-digit PIN + optional alphanumeric password, Favorites management, and Shared Playlists CRUD (`Visto en lista` badge).
- [ ] **Masters Inline CRUD**: Alphabetical root selector (`Consolas / Plataformas`), create, inline edit, delete/deactivate, and prev/next detail modal across all 4 tabs.
- [ ] **Users Administration Parity & Live Verification**: Email, role, Access Group & Collection grant assignment modal, page-size selector (`10/25/50/100`), live Keycloak browser verification of create/edit/deactivate/reactivate + avatar upload/remove + existing-volume provisioning (**password recovery remains deferred**).
- [ ] **Dedicated Content Viewer Detail Route (`/manager/viewer/:id`)**: Full metadata, episodes/chapters, audio hierarchy, game region grouping, subtitle/caption tracks (`.srt`/`.vtt`), offline-drive (`Offline ≠ deleted`) badges, Favorites/Playlist actions, sanitized Markdown HTML, opt-in Nostalgist UI, and seekable Range player.
- [ ] **Theme Editor (`/manager/theme-editor`) end-to-end support**: Add live **Apply** button, inject custom CSS variables into `:root` in `PreferencesService`, expose `custom-<slug>` themes in Header/Profile/Login selectors, `color-scheme` base + WCAG contrast check, JSON/CSS import + export, backend JSONB persistence, and `en`/`es`/`ca` i18n.
- [ ] **Stack Health UI parity**: Grafana-style `TimeRangePicker` (presets + custom range), full `en`/`es`/`ca` i18n, and honest error/offline probe states.
- [ ] **Accessibility & Expanded Playwright Matrix**: Keyboard/focus-trap/focus-restore checks, `prefers-reduced-motion` for Glitch Logo, `en`/`es`/`ca` (+30% overflow checks), all 9 themes × 3 densities × `tall`/`short` header matrix, role-boundary E2E (`user` vs `movierecord-dev` vs `movierecord-user-admin`), `KIDS` PIN gate, CRUD reload persistence, and Dev Container restart token-renewal check.

### Infra Prerequisites for P1 & Master Doc Sync

- [ ] Add PostgreSQL 17 service container to `.github/workflows/quality.yml` (enables live Flyway `V1 → V9` and concurrency tests in CI).
- [x] Add `ffmpeg`, `mediainfo`, `curl`, and `HEALTHCHECK` (`http://127.0.0.1:8080/actuator/health`, `USER 10001:10001`) to production `Dockerfile`.
- [x] Author `deploy/nginx.prod.conf` (static SPA fallback, `/api/` + `/auth/` proxy, `proxy_buffering off` for `Range`, security headers/CSP, WebSocket timeouts, zero `autoindex`).
- [x] Reconcile drift in `docs/decisions.md` (fixed `Collections vs Libraries` row, removed outdated `@angular/material`, `V1`–`V3`, `4.2.0`, `comfy`, and Android TV notes), `docs/architecture.md` (`V1`–`V11`, `apps/agent/`, `deploy/`), `docs/README.md`, `README.md`, and created `docs/deployment.md`.

---

## P2 — Tooling, Modular Growth, Advanced Features & Self-Hosted Production

### Tooling, Quality Gates & Brand Assets (P2)

- [ ] Configure `angular-eslint` and `lint` script in `apps/web/package.json`; add `shellcheck` on `scripts/*.sh` and `.devcontainer/**/*.sh` to CI.
- [ ] Add OpenAPI 3.2 ↔ `apps/web/src/manager/core/api/` contract drift check and frontend XSS static checks (`innerHTML`, `bypassSecurityTrust*`, external CDNs, unrevoked `URL.createObjectURL`).
- [ ] Add CI `docker build` smoke checks plus Maven & pnpm dependency caching in `.github/workflows/quality.yml`.
- [x] Remove legacy `apps/android-tv/` and `scripts/build-tv.sh`.
- [ ] Regenerate raster brand assets via `bash brand/export.sh` on a host with Inkscape + ImageMagick from the reconstructed `580×124` `movierecord.svg` and `192×192` `favicon.svg`.

### Advanced Domain Features & Observability (P2)

- [ ] Add `file_role` materialized counts (`folder_count`, `primary_file_count`, `sidecar_file_count`) and ICU numeric collation (`en-u-kn-true` on `postgres:17-bookworm`) for Windows natural dirs-first sorting.
- [ ] Add `SERIES_GAP_REPORT` (local sequence gaps + source crosswalks distinguishing missing episodes, OVAs, extras, and unmatched files with reviewable uncertain matches) and `LOG_PURGE` scheduled/manual jobs.
- [ ] Benchmark **trusted SpEL vs Java predicates** with identical workloads for Dynamic Library queries.
- [ ] Add WebSocket / SSE live push for Jobs & Stack Health with REST reconcile fallback.
- [ ] Polish `/manager/design-system` with interactive 20-effect Glitch Logo playground controls, 5 collapsible component families linking to `primeng.org`, UI State Simulator, and optional quick toggle in header avatar menu.

### Self-Hosted Production Deployment & Release Delivery (P2)

- [x] Author production Compose stack (`deploy/compose.prod.yaml` + `deploy/.env.prod.example`), `Dockerfile.web`, and `deploy/nginx.prod.conf`, separate from `.devcontainer/compose.yaml` (non-root `10001:10001`, explicit RO vs RW media volume placeholders, memory caps, `unless-stopped`, healthchecks, optional `profiles: [ai]` Ollama service, zero Docker socket mount).
- [x] Package parameterized production Keycloak realm template (`deploy/keycloak/movierecord-realm.prod.json`, `start --import-realm`) + custom Starfield login theme, and document self-hosted TLS/reverse-proxy termination (`docs/deployment.md`).
- [x] Author one-command local installer (`scripts/install-local.sh` + `scripts/install-local.ps1`), multi-component release delivery packager (`scripts/deliver.sh`), PostgreSQL 17 backup/restore script (`scripts/db-backup-restore.sh`), and free GHCR publish workflow (`.github/workflows/release-images.yml`).
- [x] Package cross-platform `apps/agent/` kit (shaded `movierecord-agent.jar`, Linux `build-installer.sh` + `systemd --user`, Windows `build-installer.ps1`, `README.md`). _(Remaining host-only check: building `.msi`/`.exe` on Windows with `jpackage` + WiX.)_
- [ ] Validate unattended reboot recovery, startup ordering, offline mount preservation (`Offline ≠ deleted`), and clean-volume DB restore drill on the target host.

---

## Deferred / Under Evaluation

- [ ] Liquid UI `CapabilityProvider` SPI & `GET /api/v1/manager/capabilities` (`Cache-Control: no-store`, `NgComponentOutlet` static allow-list).
- [ ] Time-boxed `ngx-formly` PoC (only if in-house form renderer hits limits) and `@a2ui/angular` evaluation (only after `>= 1.0`, zoneless-compatible, untrusted/sandboxed AI output).
- [ ] User password recovery workflow (Keycloak self-service email/SMTP).
- [ ] Separate standalone Web Viewer client or TV client re-evaluation (only after Manager + Local Discovery Agent reach full maturity).

---

## Completed Baseline Scaffolds & Foundations (V0–V5 Vertical Slices)

> Initial vertical slices and foundations are wired end-to-end for local demo/Playwright visual smoke checks. Production hardening, full CRUD, AuthZ scoping, real pipelines, and clean-volume verification remain tracked in **P0/P1** above.

- [x] **V0 — Foundation, Latest Versions, PrimeNG v22 + Tailwind CSS v4 & Shell:** Backend (`Spring Boot 4.2.1`, `Springdoc 3.3.0`, `Spring Modulith 2.2.0`) and Angular (`22.3.4`, `PrimeNG 22.1.6`, `Tailwind CSS 4.3.5`, `tailwindcss-primeui 0.6.1`, `TypeScript 6.0.3`); safe identifier JSONB validation (`^[a-z0-9][a-z0-9_-]{0,63}$`); `movierecord-dev` role; Manager shell (5 prototype-ordered sidebar groups, header Local Agent pill using `fetch` `credentials: 'omit'`, sticky sidebar, footer version); `login`, `home` (KPIs), `profile` (9 Starfield themes + `system`, 3 densities with live `font-size` scaling), `users`, `storage`, `/manager/design-system`, and initial `/manager/theme-editor` (`custom-<slug>` localStorage scaffold). Zero PrimeNG `*Module` imports, zero compiler/build warnings.
- [x] **V1 — Storage & Local Discovery Agent (Vertical Slice):** `MockStorageRepository` schema v2 parsing, `Storage` Hub UI scaffold (`Explorer` search, `Units & Moves` KPI strip, `Local Agents`), standalone Java 25 `apps/agent/` scaffold (`Javalin 6.7.0` loopback `127.0.0.1:4820` + `Swing/FlatLaf 3.6`, strict CORS on `GET /api/status`).
- [x] **V2 — Durable Jobs & Normalization (Vertical Slice):** Flyway `V6` schema authored + dev-seeded `GET /jobs`, `GET /jobs/normalization`, Quarantine toggle UI.
- [x] **V3 — Masters & Dynamic Libraries (Vertical Slice):** Flyway `V7` schema authored + dev-seeded `GET /masters` (4 tabs) and `GET /libraries` + PR approve/reject UI.
- [x] **V4 — 3-Tier Collections & Viewer Profiles (Vertical Slice):** Flyway `V8` schema authored + dev-seeded `GET /collections` (tier filters, `revision_number + 1` publish) and `GET /viewer-profiles` UI.
- [x] **V5 — Content Viewer, Stack Health & Keycloak Theme (Vertical Slice):** Web Viewer scaffold with `sample.mp4` HTTP `Range` (`206`/`416`) endpoint + temporary `Blob` player + raw Markdown `<pre>` + game notice; typed `Stack Health` endpoint (real PG `SELECT 1` + JVM metrics + stubbed container series, zero Docker socket) + 4 SVG sparklines + 6 service cards; custom Keycloak 26 Starfield Login Theme (`.devcontainer/keycloak/themes/movierecord/login/`).
- [x] **Playwright Visual Smoke & Living Evidence Report:** `@playwright/test` Chromium suite verifying computed styles (`compact < standard < spacious`, `p-table` header contrast, `p-card` borders, 5 sidebar groups, `Storage` without `"invalid JSON"`, `Stack Health` SVGs, `Viewer` video, `Theme Editor`) + git-ignored `evidences/index.html` (27 screenshots) and `evidences/decisions-log.md`.
- [x] **Initial Platform & Governance:** Lombok on JDK 25, Spring Modulith 2.2.0 (`ModulithArchitectureTest`), generic `.agents/plugins/movierecord/` harness (`check-agents.py`), mixed-CA startup fix (`test-devcontainer-ca.sh`), Flyway `V1`–`V9` migrations authored (with `V4__remove_tv_tables.sql`), and `StorageModuleTest` (`ApplicationContextRunner`).
