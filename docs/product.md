---
title: MovieRecord Product Guide
area: product
status: active
tags:
  - movierecord
  - product
  - manager
  - libraries
  - tv
  - design
---

# MovieRecord product guide

MovieRecord discovers media sources, catalogs metadata, organizes files with reviewable plans, and publishes curated libraries with explicit profile access. It covers films, series, documentaries, anime, and later games (books and photos are outside this catalog).

> [!IMPORTANT]
> **Agreed delivery order:** Deliver the **Manager** first, then the **web viewer**, and finally **Android TV**. Keep shared catalog, access, and job contracts independent of client placement.

## Delivery order

| Phase         | Goal                                                                                                         | Boundary / status                                                                                                       |
| ------------- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| 1. Manager    | Discover sources, manage catalog/files, normalize names/layouts with preview and approval, administer users. | Current priority. Keycloak dev realm, Manager API, Flyway `V1`/`V2`, and read-only mock storage module exist.           |
| 2. Web viewer | Browse and view libraries available to the active profile.                                                   | Placement inside the Manager SPA or as a separate web client remains open.                                              |
| 3. Android TV | Remote-friendly living-room playback and per-account device enrollment.                                      | Existing TV prototype (`apps/android-tv` and `tv` backend module) is preserved for later hardware and hardening phases. |

Shared catalog, access, and job contracts stay independent of client placement.

---

## Manager workflows

### 1. Discover and register sources

1. Scan local, removable, and configured UNC sources independently. Report partial results, timeouts, errors, and cancellation; detect aliases and overlapping roots; keep offline catalog metadata searchable.
2. Validate reachability, free space, and capabilities. Unknown destination quota blocks cross-volume moves.
3. Preview creation of `Películas`, `Series`, and `Anime` folders on a selected root. Creating folders requires an explicit write grant; never format disks.

> [!NOTE]
> **Simulated storage in development:** The read-only `storage` module (`MockStorageRepository` / `StorageCatalogService`) reads `tests/mockdata-filesystem.json` strictly as text to build a virtual tree in memory. Missing or invalid mock files degrade gracefully without breaking the rest of the Manager. Automated tests must use separate synthetic fixtures only.

```mermaid
flowchart TD
  Mode[Choose discovery mode] --> Local[Local volumes]
  Mode --> Removable[Removable volumes]
  Mode --> Network[Configured network / manual UNC]
  Local --> Results[Progress and source status]
  Removable --> Results
  Network --> Results
  Results --> Selection[Select root and scan scope]
  Selection --> Validation[Check reachability, overlaps and permissions]
  Validation --> Register[Register root]
```

### 2. Scan, review duplicates, and normalize

- Preserve original file names, technical tags, provenance, and sidecar associations. Treat sidecar text as untrusted data and redact secrets.
- Distinguish local sequence gaps from confirmed missing episodes; handle specials, OVAs, extras, and alternate numbering as reviewable matches.
- Separate exact byte duplicates from probable matches (title, edition, duration, tracks). Keep useful variants visible.
- Compare flat and per-work layouts in preview. Prefer Spanish release titles with pinned aliases (e.g., preserve `One Piece` and `Kimetsu no Yaiba`).
- Block collisions, ambiguous sidecars, reserved names, traversal, and junction escapes. Cross-volume moves copy to staging, verify, confirm, and journal recovery—never auto-delete.
- Optional AI suggestions are untrusted and have no write access; deterministic rules work offline.

```mermaid
flowchart TD
  Original[Original filename] --> Parse[Extract tokens and technical tags]
  Parse --> Identify[Identify work if metadata available]
  Identify --> Rules[Apply approved naming rules]
  Rules --> Template[Build layout and naming plan]
  Rules --> Suggestions[Optional untrusted suggestions]
  Suggestions --> Template
  Template --> Preview[Review changes and conflicts]
  Preview --> Approval{Operator approves}
  Approval -->|Yes| Job[Queue authorized operation]
  Approval -->|Revise| Template
```

### 3. Jobs and account administration

Expensive operations (discovery, scans, publication, file moves) run as durable jobs with progress notifications and concurrency limits. Keycloak remains the identity provider; the Manager delegates user listing, creation, editing, and deactivation through a service account (password recovery deferred). Keycloak impersonation requires delegated grants and auditing. MovieRecord profile preview stays read-only under the administrator identity.

---

## Libraries and profiles

| Concept       | Meaning                                                                                                                                                                                |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Catalog       | Indexed metadata for media works and assets across registered sources.                                                                                                                 |
| Collection    | System grouping (`films`, `series`, `anime`, `documentaries`, `games`) **plus** user-created collections/sagas (e.g., _Studio Ghibli_, _Marvel_). **Collections do not grant access.** |
| Library       | Curated, publishable view with visibility (`Private`, `Per-profile`, `Public`), typed queries + overrides, atomic immutable revisions, and per-profile grants.                         |
| Profile grant | Access to a library for the active profile. Search scope (`NONE`, `ASSIGNED`, `GLOBAL`) is separate.                                                                                   |

```mermaid
flowchart TD
  Catalog[Global catalog] --> Collections[Collections]
  Collections --> Builder[Manager library builder]
  Filters[Advanced filters] --> Builder
  Selections[Manual inclusions / exclusions] --> Builder
  Builder --> Preview[Preview membership]
  Preview --> Revision[Publish immutable revision]
  Revision --> Profiles[Profiles with current grants]
```

Publication applies pinned inclusions then exclusions, stages the new membership, and switches the active pointer atomically. A failed refresh keeps the previous revision live. Enforce current grants on counts, suggestions, artwork, details, downloads, and playback. Age filters during composition never grant access outside the published library. Keep rating schemes distinct and treat unknown ratings explicitly.

Initial game scope covers catalog metadata, platform/region/revision, and curated libraries. Browser emulation is deferred exploration.

---

## Android TV prototype

The current checkout contains a single-process development slice under `kalfilla.movierecord.tv` (`GET /api/config`, `POST /api/tv`) and `apps/android-tv`:

- Pairing uses a short-lived code (`action=start`, `poll`, `link`, `list`, `play`, `pause`, `stop`, `remove`), storing only the token hash in PostgreSQL (`televisions` table). Pending codes, presence, and latest commands remain in memory with HTTP polling.
- Synthetic media only; no catalog, profile grants, durable command log, or WebSockets yet.
- **Node prototype:** `pnpm run demo` at `http://127.0.0.1:4173` (loopback only, in-memory registry).
- **Target production design:** OAuth Device Authorization ([RFC 8628](https://www.rfc-editor.org/rfc/rfc8628)), authenticated WebSockets, monotonic command IDs, secure device credential storage, and per-request playback tickets (`GET /api/me/tvs`, `DELETE /api/me/tvs/{binding}`, `POST /api/me/tvs/{binding}/commands`).

---

## Visual design and prototypes

![MovieRecord ribbon mark](../brand/movierecord.svg)

- **Palette & themes:** Starfield × MovieRecord Command Center direction with **dark (default), light, and system** themes using 3-tier semantic `--mr-*` CSS tokens and comfortable readability. Full 14-section specification in [design-system.md](design-system.md).
- **Brand & Glitch FX:** Updated `brand/movierecord.svg` and `brand/favicon.svg` Inkscape masters with live-SVG hydration running all **20 Starfield glitch effects** (auto-cycling + on-demand launcher in prototypes and `<mr-brand-logo>` in Angular).
- **Typography:** Hybrid local fonts — **`Allerta Stencil`** for display/hero headings, **`Cascadia Code`** across navigation, metrics, tables, and technical values (disable ligatures where literal paths, hashes, or regex require glyph fidelity), and `system-ui` sans-serif for forms and long prose.
- **Layout & customization:** Profile-configurable **`tall`/`short` header** (with optional scroll-shrink in `tall`), **independent sticky collapsible left sidebar** (no redundant hamburger beside the title), route-driven breadcrumbs, **3-level proportional `--density-scale`** (Prototype Studio v3 proposal: `compact 0.75`, `standard 1.0`, `spacious 1.15`, replacing `comfy`; current `apps/web` + backend keep `standard 1.0 / comfy 0.85 / compact 0.70` until sync), original MovieRecord logo, avatar-only account menu with quick controls (no visible account name), language selector (`en`/`es`/`ca`), and centered copyright starting in 2026.
- **UI library & synced preferences:** Standardize on **`@angular/material` + `@angular/cdk`** (M3 token theming, Phase 2) and persist cross-browser UI preferences in a JSONB field on the user record synced with `localStorage`.
- **Accessibility:** Visible focus, keyboard traversal, responsive layouts, touch targets, and non-color (icon + text) status indicators. Never reuse admin tables for living-room TV navigation.
- **Prototypes & examples:** Browse `http://localhost:4200/prototypes/` (directory index via NGINX) or open `http://localhost:4200/prototypes/panel.html` (`pnpm run prototypes` loopback helper on port `4205` if `nginx` is not running). Run `node --test examples/*.test.mjs` for executable synthetic design examples. Brand sources live in [brand/](../brand/).

![Manager prototype with sidebar, status cards, and job list](assets/manager-prototype.webp)

---

## Local Discovery Client (Proposed — `v1.0b`)

To discover and manage local drives directly without mounting network shares (SMB/NFS) into the server container, MovieRecord plans a lightweight, language-agnostic **Local Discovery Client** (Java or .NET):

- **Outbound-only HTTPS:** the agent initiates connections to the backend over HTTPS (zero inbound ports on desktop hosts).
- **Enrollment & auth:** small revocable token stored in a local `.ini` file (optionally bootstrapped via a tiny single-screen local welcome page).
- **Least privilege:** `allow_mutations = false` by default (read-only scanning until the operator explicitly enables file operations per host).
- **Job protocol:** HTTP claim/heartbeat/complete (`POST /api/v1/jobs/claim`) with PostgreSQL atomic leases and monotonic fencing tokens.

---

## 3-Tier Collections, Viewer Profiles & Shared Playlists (Proposed — `v1.0b`)

- **Libraries (admin-managed, dynamic):** generalist views defined by selected storage roots/folders, Content Types, and granted **Access Groups/Tags** (`Familia`, `Infantil`). Non-admins view read-only.
- **Collections (personal, materialized `Rev #N`):** three scopes: **Mine** (private), **Shared with me** (RO default, optional RW from owner), and **Public** (RO for all except owner and owner-authorized users). Admins can inspect all users' collections on the same screen via an `Owner` filter. **All reads strictly intersect with the active user's granted Libraries.**
- **Viewer Profiles (streaming-style):** each user can manage viewing profiles with **Favorites** and **Playlists** (`Private`, `Shared`, `Public`) to drive future recommendations. For **Shared Playlists**, watched state is stored on `(playlist_id, media_item_id)` so co-watching syncs across members without overwriting personal histories; item detail views show a **`Visto en lista: "<nombre>"`** badge with an optional 1-click copy to personal history. A future **unified watch-history report** aggregates watched state across personal history and all playlists (admins see all in this domestic app; regular users see their own).

### Functional Design Decisions (`v1.0b · proto 6.4`)

- **Offline removable drives in Viewer:** items remain visible with an `Offline drive` badge, disabled playback button, and disk label prompt.
- **Automatic `METADATA_ENRICH` precedence:** user edits > local sidecar (`.nfo`/tags) > external provider (never overwriting manually locked fields).
- **Series/Anime episode gaps (`SERIES_GAP_REPORT` job):** reports missing episodes in main seasons (`S01+`) as an expandable tree; `S00`/OVAs appear separately as informational items.
- **Games/ROMs grouping:** selectable grouping mode (`By game` / `By region` / `By file`) with `InputTags` filters for region/revision (no emulator).
- **Audio hierarchy:** selectable (`Artist → Album → Tracks` default, or flat track list / physical folders) when performance allows.
- **Recommendations:** local deterministic rules (genres, tags, sagas, directors) with optional re-ranking via local Ollama when available.
- **Kids → Adult PIN switching:** requires a 4-digit PIN on every switch from a restricted profile to an adult profile, with optional auto-return after inactivity.
- **Useful variants in Duplicates:** `4K HDR` + `1080p SDR` or distinct audio-language releases group as **Useful Variants** (not conflicts); duplicate alerts target byte-exact hash or equivalent spec matches.
- **Configurable log purge (`LOG_PURGE` job):** routine job logs are retained until an admin runs a purge job with a selectable retention window (`30 / 90 / 180 / 365 days`); security/quarantine/deletion audit records remain preserved.
