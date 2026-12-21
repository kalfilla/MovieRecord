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

## Android TV — after the web viewer

- [x] Local reference registry, one-time codes, per-user lists, remote commands, and revocation tests with a synthetic clip.
- [x] Compile Angular, Spring Boot, and Kotlin TV. Verify browser playback, QR decoding, PostgreSQL persistence, JWT verification, and ownership.
- [ ] Test LAN TV on hardware with synthetic large media (memory, temp files, first byte, seeking, disconnect, resume). Verify simultaneous ticket redemption succeeds only once.
- [ ] Test remote pairing, expired sessions, duplicate commands, and incompatible players.
- [ ] Verify the signed APK on hardware, physical QR scan, D-pad traversal, backgrounding, and reconnection.
- [ ] Test live Keycloak and KALSERVER, rotate receiver credentials, harden enrollment limits, and implement profile grants.
- [ ] Add actual catalog playback, internationalization, and full lifecycle tests.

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
- [x] Phase 1 UX/UI governance: evolve `web` → `frontend` agent, create `movierecord-design-system` skill, author `docs/design-system.md`, vendor local `Allerta Stencil` alongside `Cascadia Code`, publish `prototypes/` with directory browsing on NGINX port `4202` (`.devcontainer/nginx/nginx-dev.conf`), and deliver interactive Starfield Command Center prototype & Design System showroom.
- [ ] Phase 1 checkpoint: recreate host `nginx` container, validate `http://localhost:4202/` and `http://localhost:4202/panel.html`, and reload Antigravity session so `frontend` subagent is active.
- [ ] Phase 2 backend: add Flyway migration for a **JSONB `preferences` field on the user record** with `GET`/`PUT /api/v1/manager/me/preferences` (and hydration in `/me`), OpenAPI docs, `ProblemDetail` errors, and Modulith/unit tests.
- [ ] Phase 2 frontend (`apps/web`): add `@angular/material` + `@angular/cdk` (`22.3.x`) M3 theming, refactor `apps/web/src/manager` into `core/`, `layout/`, `shared/`, and lazy `features/` with external `.html`/`.scss` files, implement `PreferencesService` syncing JSONB preferences with `localStorage`, add Profile Appearance tab (`theme`, `density`, `headerSize`, `headerScrollShrink`, `language`), and verify themes/scales/a11y in browsers.
