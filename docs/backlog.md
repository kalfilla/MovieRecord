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
- [ ] Optional UI library migration (pending prototype sign-off): migrate `apps/web` from `@angular/material` M3 to **Bootstrap 5.3 (CSS/SCSS mapped to `--mr-*` + `--density-scale`) + `@angular/cdk`**, keeping `package.json`/`pnpm-lock.yaml` clean until approved.
- [ ] Angular Manager shell polish (prototyped in `prototypes/panel.html`): make the left sidebar sticky (`position: sticky` below header height, independent of page scroll), keep `"CENTRO DE MANDO"` left-aligned when glitch status appears, remove redundant hamburger button where sidebar collapse/expand exists, and integrate quick appearance/theme/density/language/glitch controls into the avatar menu.
- [ ] Implement **Job Detail (`job-detail`)** screen in Manager: 5-stage pipeline stepper, overall + per-source progress bars, throughput/ETA, PostgreSQL lease/fencing badge, live `.mr-mono` telemetry log, and Start/Pause/Cancel/Retry actions.
- [ ] Implement **Storage Explorer TreeSize/Baobab** modes in Manager: classic drill-down table, expandable hierarchical tree with proportional usage bars (`%`, size, file count), and interactive treemap heatmap with hover tooltips and drill-down, all sortable by name/size/files `ASC`/`DESC`.
- [ ] Implement **Reviewable Normalization & Duplicates** screen in Manager: Before→After diff plan (Spanish titles, pinned `One Piece`/`Kimetsu no Yaiba`), `Por obra` vs `Plano` layout toggle, distinct Untrusted AI vs Deterministic rule badges, blocked collision/traversal states, and exact vs probable duplicates tab.
- [ ] Implement **Curated Library Builder** screen in Manager: typed query filters, pinned inclusions/exclusions, live matching preview, immutable revision publish (`Rev #14 → #15`), and per-profile grant matrix with separate search scope.
- [ ] Build custom **Keycloak 26 Starfield login theme** matching the `keycloak-login` prototype (hero live-SVG Glitch Logo, realm badge, password visibility toggle, state views for invalid/disabled/expired/MFA, `es`/`en`/`ca` switcher) and wire it into `.devcontainer/compose.yaml`.
- [ ] Regenerate raster brand assets (`movierecord.{png,jpg}`, `favicon.{png,jpg,ico}`, `favicon-32.png`, `apple-touch-icon.png`) via `bash brand/export.sh` on a host with Inkscape + ImageMagick from the reconstructed `580×124` `movierecord.svg` and `192×192` square `favicon.svg`.
- [ ] Validate the 4-tab Bootstrap 5.3 Design System Showroom (`Fundamentos y Marca`, `Controles y Estados`, `Formularios Reales`, `Grids, Listas y Overlays`) with `Vista previa | Código | Uso y notas` living-doc cards at `http://localhost:4200/prototypes/design-system.html`.
- [ ] **Prototype Studio v3 multi-page rollout:** Review and sign off on dedicated prototype pages (`panel.html`, `storage.html`, `jobs.html`, `libraries.html`, `design-system.html`, `keycloak-login.html`, `profile.html`, `users.html`) sharing `shell.js` + `shell.css` + `i18n.js` + `capabilities.mock.json`.
- [ ] **Density v3 backend + Angular sync:** After prototype sign-off, replace `comfy` (`0.85`) with `spacious` (`1.15`) and align `compact` (`0.75`) / `standard` (`1.0`) across `apps/backend` JSONB validation and `apps/web` tokens/M3 overrides (preserving tolerant read migration `comfy` → `compact`).
- [ ] **Liquid UI capabilities contract & SPI:** Define module ownership for `CapabilityProvider` SPI (outside `features`), expose `GET /api/v1/manager/capabilities` (`Cache-Control: no-store`, separating `moduleActive`, `status`, and user `permissions`), and implement Angular `CapabilityRegistry` (Signals) + `NgComponentOutlet` with a closed static `import()` allow-list and minimal in-house form renderer.
- [ ] **Storage catalog hub backend (`storage.html`):** Implement Explorer (Table / TreeSize / Baobab) → Normalization rules → Exact/probable duplicates → Conflict/resolution queue → Reviewable `Before → After` plan → Durable job creation (no auto-delete, no direct execution from UI).
- [ ] **Libraries & Collections backend (`libraries.html`):** Implement CRUD for user-created collections/sagas (no access grants) and curated libraries (`Private` / `Per-profile` / `Public` with confirmation & privacy notice, atomic immutable revisions, rollback, and per-profile grant matrix).
- [ ] **Deferred UI engine evaluations:** Only after the in-house form renderer hits limits, run a time-boxed `ngx-formly` PoC; re-evaluate `@a2ui/angular` only after it reaches `>= 1.0`, proves zoneless compatibility, and keeps AI output strictly sandboxed/untrusted.
- [ ] **Prototype Studio v4 review & port:** Validate `prototypes/index.html` redirect, `brand-logo.css` parity across all pages in `dark` / `dark-gray` / `light` / `light-gray`, reusable `MovieRecordDataGrid` (`10/25/50/100` + row click detail), **Viewer Profiles** (`viewer-profiles.html`), admin-only **`Administración`** group, and the 5-step Storage pipeline spec ([storage-ux.md](storage-ux.md)) including audio, `ffprobe`/`mediainfo`, visual CRON scheduler, and parallel per-unit job bars.
