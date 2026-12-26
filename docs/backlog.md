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

See [product.md](product.md) for delivery order (**Manager → web viewer → Android TV**) and [decisions.md](decisions.md) for decision status.

> [!TIP]
> **Obsidian tip:** Standard Markdown checkboxes (`- [ ]` / `- [x]`) work natively with the Obsidian **Tasks** plugin, letting you filter pending work by phase without splitting this file.

## Manager — current product priority

### SPA Migration Roadmap (V0 → V5, `prototypes/` frozen as visual spec)

- [ ] **V0 — Foundation, Latest Versions, PrimeNG v22 + Tailwind CSS v4 & Design System (in progress):** Upgrade backend (`Spring Boot 4.2.1`, `Springdoc 3.3.0`) and Angular (`22.3.4`, `PrimeNG 22.1.6`, `Tailwind CSS 4.3.5`, `tailwindcss-primeui 0.6.1`, `TypeScript 6.0.x`); validate user preferences by safe identifier format (tolerant `comfy → compact` read migration); add Keycloak `movierecord-dev` role; rebuild Manager shell, `login`, `home`, `profile` (9 Starfield themes + `system`, 3 densities), `users`, `storage`, and lazy `/manager/design-system` vertical (linking to upstream `primeng.org` docs). Keep `tv` build isolated.
- [ ] **V1 — Storage & Local Discovery Agents:** Real `storage` roots/units discovery, TreeSize/Baobab explorer (`p-treetable` + treemap), `STORAGE_MOVE` 4-step flow, outbound-only agent registration/pairing + standalone `agent-ui`.
- [ ] **V2 — Durable Jobs & Reviewable Normalization:** `jobs` + `runner` modules, PostgreSQL atomic leases/fencing, WebSockets + REST reconcile, 5-stage Job Detail, `STORAGE_SCAN` / `STORAGE_NORMALIZE` / `SERIES_GAP_REPORT` / `LOG_PURGE`, Quarantine-first ladder.
- [ ] **V3 — Masters & Dynamic Libraries + Ingestion PRs:** `catalog` masters (`Tipos de contenido`, `Consolas/Plataformas`, `Extensiones sidecar`, Windows natural dirs-first sorting), Dynamic Libraries (`catalogProfile`, no ACLs on libraries) + PR-style ingestion queue.
- [ ] **V4 — 3-Tier Collections & Viewer Profiles:** Single-boundary ACLs on Collections (`Mías`/`Compartidas` RO|RW/`Públicas`, hierarchical catalog explorer, immutable `Rev #N`), Viewer Profiles (`Perfil ∩ Usuario` ceiling, 4-digit PIN, Favorites & Shared Playlists).
- [ ] **V5 — Content Viewer, Stack Health & Keycloak Theme:** Web Viewer (`viewer` + `viewer-detail`, Range/seek streaming), Stack Health (Grafana-style `TimeRangePicker`, ring buffer + Prometheus SPI), Keycloak 26 Starfield Login Theme.

### Detailed acceptance criteria

- [ ] Verify the standard Angular CLI, NGINX, and Spring development workflow and Keycloak accounts against a running Dev Container.
- [ ] Validate future streaming memory, first byte, Range, seek, and cancellation before viewer delivery.
- [ ] Discover local, removable, or configured UNC sources independently. Show partial results, cancellation, timeouts, and per-source errors. Detect aliases and overlapping roots. Offline does not imply deleted. Unknown writable quota blocks cross-volume moves.
- [ ] Preview creation of `Películas`, `Series`, and `Anime` on a selected root. Never format disks. Require a separate write grant. Keep original names, technical tags, provenance, and sidecars searchable offline. Sanitize indexed text and redact secrets. Never execute sidecars.
- [ ] Compare flat and per-work layouts. Prefer Spanish release titles with pinned aliases. Preserve `One Piece` and `Kimetsu no Yaiba`. Block ambiguous sidecars, reserved names, traversal, junction escapes, and collisions. Check capacity with reserve, copy to staging, verify before retirement, journal recovery. Never auto-delete.
- [ ] Use local sequence gaps and source crosswalks to distinguish missing episodes, OVAs, extras, and unmatched files. Keep uncertain matches reviewable.
- [ ] Test optional AI outage, progress reconnect, and duplicate worker claims. Compare trusted SpEL against Java predicates with identical workloads.
- [ ] Verify explicit module imports and `@ConditionalOn*` conditions with Spring context tests. Fail closed on missing identity configuration. Add `@ApplicationModuleTest` slices for `storage`, `manager`, and `tv`.
- [ ] Migrate raw `ResponseStatusException` responses incrementally to centralized RFC 7807/9457 `ProblemDetail` error handling with stable error codes.
- [ ] Exercise simultaneous database claims across processes, lost leases, write conflicts, and offline mounts.
- [ ] Verify Manager login, avatars, and user administration in a browser against the local Keycloak realm, including existing-volume provisioning.
- [x] Apply the initial Flyway migrations to the empty development database and verify authenticated profile and user administration endpoints for both development accounts through NGINX.
- [ ] Verify sustained browser token renewal and Manager login after a full Dev Container restart.
- [ ] Create and edit synthetic film metadata. Verify that catalog changes survive restart.
- [ ] Decide how to provision the first administrator in an empty installation (controlled backend bootstrap vs one-time console token).
- [ ] Create and publish curated libraries. Verify atomic publication, profile-scoped reads and counts, and immediate revocation on the next request.
- [ ] Assign and revoke library access from user administration. Verify ordinary users cannot access administrative operations.
- [ ] Verify creation, editing, deactivation, and reactivation of synthetic accounts. Password recovery remains deferred.

## Web viewer — after the Manager

- [ ] Choose between a viewer section in the administration SPA and a separate web client after the Manager workflow is ready.
- [ ] Test explicit game and film libraries, unknown ratings, denied artwork requests, revocation, PIN-protected adult switching, and language preferences. No ROM execution or emulator integration.

<!-- ## Android TV — after the web viewer

- [x] Local reference registry, one-time codes, per-user lists, remote commands, and revocation tests with a synthetic clip.
- [x] Compile Angular, Spring Boot, and Kotlin TV. Verify browser playback, QR decoding, PostgreSQL persistence, JWT verification, and ownership.
- [ ] Test LAN TV on hardware with synthetic large media (memory, temp files, first byte, seeking, disconnect, resume). Verify simultaneous ticket redemption succeeds only once.
- [ ] Test remote pairing, expired sessions, duplicate commands, and incompatible players.
- [ ] Verify the signed APK on hardware, physical QR scan, D-pad traversal, backgrounding, and reconnection.
- [ ] Test live Keycloak and KALSERVER, rotate receiver credentials, harden enrollment limits, and implement profile grants.
- [ ] Add actual catalog playback, internationalization, and full lifecycle tests. -->

## Deferred exploration

- [ ] Later, separately assess browser emulator compatibility and licensing.

## Platform, architecture, and tooling

- [x] Configure and verify Lombok annotation processing in Maven (`apps/backend/pom.xml`) and VS Code settings on JDK 25.
- [x] Activate **Spring Modulith 2.2.0** (`@Modulithic`), reorganize `kalfilla.movierecord` into balanced modules (`features`, `storage`, `manager`, `tv`) with `internal/{controller,service,repository,config}` layers, and verify with `ModulithArchitectureTest`.
- [x] Migrate agent harness from `.codex/` to generic `.agents/plugins/movierecord/` plugin, clean Codex remnants from `.devcontainer/`, and consolidate documentation into 8 master documents.
- [x] Reproduce the Dev Container startup failure with a mixed CA directory. Test filtered public CA export, rejection of unsafe inputs, concurrent starts, certificate removal, and the read-only Compose mount.
- [ ] Rebuild the Dev Container after the `.devcontainer/` cleanup and run `bash scripts/check-devcontainer.sh` + live Antigravity subagent delegation check.
- [ ] Verify the read-only SSH mount and Git authentication on the target workstation.
- [ ] Verify development builds, Compose network, Maven/pnpm cache reuse, database persistence, and Keycloak login on the target workstation.
- [ ] Verify the consolidated `.devcontainer/compose.yaml` and PostgreSQL first-volume initialization, including the `tv` profile.
- [x] Phase 1 UX/UI governance: evolve `web` → `frontend` agent, create `movierecord-design-system` skill, author `docs/design-system.md`, vendor local `Allerta Stencil` alongside `Cascadia Code`, publish `prototypes/` with directory browsing, and deliver interactive Starfield Command Center prototype & Design System showroom.
- [ ] Phase 1 checkpoint: recreate only the `nginx` container once on the host (`docker compose -f .devcontainer/compose.yaml up -d --force-recreate nginx`) to attach the `./nginx:/etc/nginx/conf.d:ro` directory mount (enabling `nginx -s reload` hot reload) and validate `http://localhost:4200/prototypes/` and `http://localhost:4200/prototypes/panel.html`.
- [x] Phase 2 backend: add Flyway `V3__manager_user_preferences.sql` (`manager_avatar` → `manager_user` with `preferences JSONB`), atomic JSONB patch merge, `GET`/`PUT /api/v1/manager/me/preferences` (and hydration in `/me`), OpenAPI docs, scoped `ManagerExceptionHandler` RFC 9457 `ProblemDetail` errors, and Modulith/context/unit/MockMvc tests.
- [x] Phase 2 frontend (`apps/web`): add `@angular/material`, `@angular/cdk`, and `@angular/forms` (`22.3.3`) M3 theming, refactor `apps/web/src/manager` into `core/`, `layout/`, `shared/`, and lazy `features/` with external `.html`/`.scss` files, implement `PreferencesService` syncing JSONB preferences with `localStorage` (optimistic update, `requestVersion` guard, rollback), add Profile Appearance tab, and keep `tv` build isolated.
- [ ] Phase 2 runtime verification: execute Flyway `V1` → `V2` → `V3` upgrade against live PostgreSQL 17, verify `/api/v1/manager/me/preferences` persistence and rollback in a live browser with Keycloak, and visually review `dark`/`light`/`system` × `standard`/`comfy`/`compact` × `tall`/`short` header × `en`/`es`/`ca`.
- [ ] Design System v2 & Glitch Logo visual check: verify the 14-section `docs/design-system.md`, all 20 Starfield glitch effects on the reconstructed `brand/movierecord.svg` (`580×124`, 10 independent `data-glyph` paths, `transform-box: view-box` mirror fix in both `prototypes/panel.html` and Angular `<mr-brand-logo>`), and `nginx -s reload` hot reload in the host container.
- [ ] UI library migration (`apps/web`): migrate from `@angular/material` M3 to **PrimeNG v22 (Community License)** mapped to Starfield `--mr-*` tokens + `--density-scale`, pending confirmation of Tailwind CSS v4 vs custom SCSS and a small Angular 22.3 PoC. Keep `package.json`/`pnpm-lock.yaml` clean until migration begins.
- [ ] Angular Manager shell polish (prototyped in `prototypes/panel.html`): make the left sidebar sticky (`position: sticky` below header height, independent of page scroll), keep `"CENTRO DE MANDO"` left-aligned when glitch status appears, remove redundant hamburger button where sidebar collapse/expand exists, and integrate quick appearance/theme/density/language/glitch controls into the avatar menu.
- [ ] Implement **Job Detail (`job-detail`)** screen in Manager: 5-stage pipeline stepper, overall + per-source progress bars, throughput/ETA, PostgreSQL lease/fencing badge, live `.mr-mono` telemetry log, and Start/Pause/Cancel/Retry actions.
- [ ] Implement **Storage Explorer TreeSize/Baobab** modes in Manager: classic drill-down table, expandable hierarchical tree with proportional usage bars (`%`, size, file count), and interactive treemap heatmap with hover tooltips and drill-down, all sortable by name/size/files `ASC`/`DESC`.
- [ ] Implement **Reviewable Normalization & Duplicates** screen in Manager: Before→After diff plan (Spanish titles, pinned `One Piece`/`Kimetsu no Yaiba`), `Por obra` vs `Plano` layout toggle, distinct Untrusted AI vs Deterministic rule badges, blocked collision/traversal states, and exact vs probable duplicates tab.
- [ ] Implement **Curated Library Builder** screen in Manager: typed query filters, pinned inclusions/exclusions, live matching preview, immutable revision publish (`Rev #14 → #15`), and per-profile grant matrix with separate search scope.
- [x] Build custom **Keycloak 26 Starfield login theme** (`.devcontainer/keycloak/themes/movierecord/login/`, local fonts + `movierecord.svg`, `en`/`es`/`ca`) and wire it into `.devcontainer/compose.yaml`, `movierecord-dev-realm.json`, and `scripts/provision-manager-dev.py`. (Recreate `keycloak` container on host to attach the new read-only mount.)
- [ ] Regenerate raster brand assets (`movierecord.{png,jpg}`, `favicon.{png,jpg,ico}`, `favicon-32.png`, `apple-touch-icon.png`) via `bash brand/export.sh` on a host with Inkscape + ImageMagick from the reconstructed `580×124` `movierecord.svg` and `192×192` square `favicon.svg`.
- [ ] Validate the 4-tab Bootstrap 5.3 Design System Showroom (`Fundamentos y Marca`, `Controles y Estados`, `Formularios Reales`, `Grids, Listas y Overlays`) with `Vista previa | Código | Uso y notas` living-doc cards at `http://localhost:4200/prototypes/design-system.html`.
- [x] **UI library decision (`apps/web`):** Chose **PrimeNG v22 (Community License)** for personal, non-commercial domestic use; discarded `@angular/material` M3 (and did not select `@openng/optimus-ui` or Bootstrap 5.3). Keep `package.json`/`pnpm-lock.yaml` clean until migration begins.
- [ ] **Density v3 & neutral-gray themes sync:** After prototype sign-off, replace `comfy` (`0.85`) with `spacious` (`1.15`), align `compact` (`0.75`) / `standard` (`1.0`) across `apps/backend` JSONB validation and `apps/web` tokens (preserving tolerant read migration `comfy` → `compact`), and port `dark-gray` / `light-gray` + `--mr-z-backdrop: 90 < --mr-z-modal: 100`.
- [ ] **Angular Manager shell polish (`apps/web`):** Sticky left sidebar with footer-pinned collapse/expand link (swapping to expand icon when collapsed), horizontal group dividers, fixed portal tooltips (`--mr-z-tooltip`), left-aligned live-SVG glitch logo, no redundant header hamburger, avatar quick controls, mandatory `<h1>` subtitles, and footer versioning (`© 2026 MovieRecord · v1.0b`).
- [ ] **Normalized Angular component suite:** Port `DataGrid` (`10/25/50/100`, icon-only row actions), flat `TreeTable` + `Sorter` (Windows natural dirs-first + Table→Tree sync), `TagPicker` (`InputTags` with `+` popover & Master confirm dialog), 3-group `FilterBar`, `FolderTreePicker`, `PreviewDrawer` (embedded per-type compact player), `Stepper`, `TripleConfirm` (Quarantine-first ladder), and Optimus-inspired components (`Splitter`, `Timeline`, `PickList`, `Knob`, `Rating`, `Fieldset`, `Toolbar`).
- [ ] **Prototype-to-Angular Manager screens:** Port **Storage Hub + detached wizard**, typed **Jobs** (`STORAGE_SCAN` parallel per-unit bars, `STORAGE_NORMALIZE`, `LIBRARY_PUBLISH`, `METADATA_ENRICH`), **Dynamic Libraries** (`DataGrid` + drill-in Inspector + non-sidecar counts + Access Groups), **3-tier Collections** (`Mías`/`Compartidas` RO|RW/`Públicas` + admin `Owner` filter + materialized `Rev #N`), **Viewer Profiles** (Favorites + Shared Playlists w/ `Visto en lista` badge), **Masters** (`Tipos de contenido` → `Consolas`, `Grupos de acceso`, `Extensiones sidecar` w/ inline edit + modal prev/next), **Users**, **Stack Health** (global + per-container SVG charts), and **Content Viewer** (`viewer` + dedicated `viewer-detail`).
- [ ] **Liquid UI capabilities contract & SPI:** Define module ownership for `CapabilityProvider` SPI (outside `features`), expose `GET /api/v1/manager/capabilities` (`Cache-Control: no-store`, separating `moduleActive`, `status`, and user `permissions`), and implement Angular `CapabilityRegistry` (Signals) + `NgComponentOutlet` with a closed static `import()` allow-list and minimal in-house form renderer.
- [ ] **Local Discovery Client (HTTP → Backend):** Design and build outbound-only HTTPS host agent (Java or .NET) configured via revocable token in `.ini` (optional tiny single-screen welcome page), `allow_mutations = false` default, local root allowlist, chunked idempotent scan ingestion, and `POST /api/v1/jobs/claim` lease-polling with fencing tokens.
- [ ] **3-Tier Collections & Shared Playlists backend:** Implement `collection` (`PRIVATE`/`SHARED`/`PUBLIC`, RO/RW ACLs, strict Library-grant intersection, admin `Owner` filter), `viewer_profile`, `profile_favorite`, `playlist` (`PRIVATE`/`SHARED`/`PUBLIC`), `playlist_item_watch_state` (synced per shared playlist, badge in `viewer-detail.html`), and future **unified watch-history report** across personal history and playlists.
- [ ] **Sidecar Master & Windows natural sorting backend:** Add `master_sidecar_extension` table, materialize `folder_count` / `primary_file_count` / `sidecar_file_count` via `file_role` at scan commit, and prefix SQL `ORDER BY` with `CASE WHEN entry_type = 'DIRECTORY' THEN 0 ELSE 1 END` + ICU numeric collation (`en-u-kn-true`).
- [ ] **Quarantine & verification ladder backend:** Keep `"never auto-delete"` invariant for automated jobs; require server-side step-up challenge + explicit write grant + audited durable job for manual moves to Quarantine (1-step) and permanent unlink inside Quarantine (double/triple verification).
- [ ] **Deferred UI engine evaluations:** Only after the in-house form renderer hits limits, run a time-boxed `ngx-formly` PoC; re-evaluate `@a2ui/angular` only after it reaches `>= 1.0`, proves zoneless compatibility, and keeps AI output strictly sandboxed/untrusted.
- [ ] **Prototype Studio `v1.0b · proto 6.3` browser review:** Validate all 15 HTML pages, `TagPicker` (`InputTags`) in Library Detail, the 7 Optimus UI additions in `design-system.html`, themes (`dark`/`dark-gray`/`light`/`light-gray`/`system`), densities (`compact`/`standard`/`spacious`), and responsive breakpoints at `http://localhost:4200/prototypes/`.
