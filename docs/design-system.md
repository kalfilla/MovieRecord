---
title: MovieRecord Design System & UX Specification
area: design
status: active
tags:
  - movierecord
  - design-system
  - ux
  - starfield
  - motion
  - usability
---

# MovieRecord Design System & UX Specification (v2)

> [!NOTE]
> **Status:** Active v2 specification — **Prototype Studio v3** live in `prototypes/tokens.css`, `prototypes/vendor/bootstrap.min.css`, `prototypes/bootstrap-starfield.css`, `prototypes/shell.{js,css}`, `prototypes/i18n.js`, `prototypes/capabilities.mock.json`, `prototypes/ds-showroom.js`, `prototypes/brand-logo-glitch.js`, and dedicated pages (`panel.html`, `storage.html`, `jobs.html`, `libraries.html`, `design-system.html`, `keycloak-login.html`, `profile.html`, `users.html` + `prototypes/pages/*.{js,css}`) at **`http://localhost:4200/prototypes/`**. **Phase 2** Angular 22 implementation currently stays on `@angular/material` M3 + `@angular/cdk` in `apps/web/src/styles.scss` and `apps/web/src/manager/` until post-prototype sign-off in `docs/backlog.md`.

Benchmarked against **Material Design 3**, **IBM Carbon**, **GitHub Primer**, **Atlassian Design System**, **Microsoft Fluent 2**, and **Shopify Polaris**, adapted to a focused self-hosted media manager and living-room TV viewer. Every section prioritizes **practical readability, crisp ergonomics, and single-source token parity** over bureaucratic certification ceremony.

---

## 1. Design Principles & Brand Identity

### Core Design Principles

1. **Calm Telemetry** — High-contrast command surfaces keep long scans, path trees, and diff plans readable without visual noise. Reserve Starfield signature motion for the brand mark and subtle status indicators.
2. **Proportional Clarity** — Lowering `--density-scale` shrinks typography, line-height, spacing, controls, radii, and field minimums together so denser views feel deliberate rather than cramped.
3. **Reviewable Trust** — Operations that inspect, move, rename, or normalize media always expose deterministic previews, technical paths with ligatures off, and clear undo/cancel affordances. Untrusted AI suggestions are visibly tagged.
4. **Local & Self-Contained** — Official SVG marks, icons, and fonts are served locally from the repository with zero external font CDNs or remote icon libraries.
5. **Pragmatic Usability** — Clear contrast, keyboard operability, readable copy in `en`/`es`/`ca`, and sensible click/tap targets are built into primitives from day one.

### Brand Mark & Chrome Rules

- **Primary wordmark:** [`brand/movierecord.svg`](../brand/movierecord.svg) (ribbon `M` mark + 10 standalone `data-glyph` paths for `ovieRecord` + symmetric sparkle star, tight `viewBox="0 0 580 124"`, unified `userSpaceOnUse` `#mr-silver` gradient, single `#mr-shadow` filter, zero Inkscape bloat or `<use>` clones).
- **Compact mark / favicon:** [`brand/favicon.svg`](../brand/favicon.svg) (exact square `viewBox="0 0 192 192"`, optically centered ribbon mark for crisp `16/32/48/64/180` px exports). Exported raster variants live in `apps/web/public/brand/` (regenerate via `bash brand/export.sh` on a host with Inkscape + ImageMagick).
- **Minimum clearspace:** Keep at least `0.25×` the ribbon height free around the wordmark on all sides.
- **Background pairing:** Designed for Starfield dark (`#070d0c`–`#0f1517`) and calibrated light surfaces (`#eef4f3`–`#ffffff`) without altering the master SVG. Never stretch, skew, or recolor the master file outside the Live-SVG Glitch Logo engine.
- **Header account chrome:** Avatar-only circular trigger (`--mr-avatar-size`) with visible focus ring and `aria-label`. Never place the user's display name next to the header avatar. In the prototype shell, quick appearance/theme/density/header/language/glitch controls live inside the avatar dropdown menu, and the left command block stays strictly left-aligned (`align-items: flex-start; text-align: left;`) so dynamic glitch status text never shifts the title.
- **Corporate footer:** Centered `© 2026 MovieRecord` (expanding to `© 2026–YYYY MovieRecord` in later years) with subtle environment/version metadata.

---

## 2. 3-Tier Token Architecture & Governance

MovieRecord uses a strict 3-tier custom-property pipeline with **1:1 parity** between [`prototypes/tokens.css`](../prototypes/tokens.css) and [`apps/web/src/styles.scss`](../apps/web/src/styles.scss).

```mermaid
flowchart LR
  P["Tier 1 · Primitives\nRaw hex/rgb, px base, ratios\n(e.g. #00ff88, #0f1517, 15px)"]
  S["Tier 2 · Semantic\n--mr-* role tokens\n(bg, surface-*, state-*, on-*, chart-*, z-*, dur-*, ease-*, glitch-*)"]
  C["Tier 3 · Component / M3\n--mat-sys-*, --mr-header-*,\n.btn, .data-table, mr-brand-logo"]
  P --> S --> C
```

### Governance Rules

- **No raw hex in features:** Feature `.scss`, `.css`, and `.html` files consume semantic `--mr-*` tokens only.
- **Parity check:** Adding or renaming any `--mr-*` token requires updating both `prototypes/tokens.css` and `apps/web/src/styles.scss` in the same change.
- **Theme deduplication:** In `apps/web/src/styles.scss`, light-theme overrides live in a single `@mixin mr-light-tokens` included by both `:root[data-theme='light']` and `@media (prefers-color-scheme: light) { :root[data-theme='system'] }`.
- **Naming pattern:** `--mr-<category>-<role>[-<variant>]` (for example `--mr-surface-sunken`, `--mr-state-hover`, `--mr-on-accent`, `--mr-z-modal`).
- **Change impact:** Document breaking token renames in `docs/decisions.md` and update affected prototypes and Angular components together.

---

## 3. Color System, Surface Layering & State Layers

Default theme is **`dark`**. Supported modes: **`dark`**, **`light`**, and **`system`** (follows `prefers-color-scheme: light`, defaulting to dark).

### 5-Step Surface Layering

| Step | Token                  | Role                                       | Dark (default) | Light     |
| ---- | ---------------------- | ------------------------------------------ | -------------- | --------- |
| 0    | `--mr-surface-sunken`  | Recessed wells, code panes, input cavities | `#06090a`      | `#dfe9e7` |
| 1    | `--mr-bg`              | Main page canvas                           | `#0a0e0f`      | `#eef4f3` |
| 2    | `--mr-surface`         | Panels, cards, dialogs, menus              | `#0f1517`      | `#ffffff` |
| 3    | `--mr-surface-raised`  | Table headers, hover cards, studio bar     | `#162125`      | `#e1ece9` |
| 4    | `--mr-surface-overlay` | Popovers, floating tooltips, sticky bars   | `#1c292e`      | `#d8e6e3` |

Shell grounds: `--mr-header-bg` (`#070d0c` / `#f5f9f8`) and `--mr-sidebar-bg` (`#0c1214` / `#e6efed`).

### Core Palette, Borders & Text

| Token                   | Role                               | Dark                  | Light                 |
| ----------------------- | ---------------------------------- | --------------------- | --------------------- |
| `--mr-border`           | Structural hairlines               | `#1e2d2f`             | `#c4d5d2`             |
| `--mr-border-strong`    | Input & control outlines           | `#4a7080`             | `#5a7873`             |
| `--mr-text`             | Primary text                       | `#e8f4f8`             | `#0f2220`             |
| `--mr-text-muted`       | Secondary labels & metadata        | `#8faeb8`             | `#3d5955`             |
| `--mr-accent`           | Brand primary / active / running   | `#00ff88`             | `#006844`             |
| `--mr-accent-secondary` | Telemetry / links / secondary      | `#00d4ff`             | `#005f85`             |
| `--mr-info`             | Informational / queued             | `#5ad7ff`             | `#005790`             |
| `--mr-warn`             | Warning / needs review             | `#ffd700`             | `#804600`             |
| `--mr-orange`           | High attention / caution           | `#ff9d3b`             | `#9a4300`             |
| `--mr-error`            | Error / destructive                | `#ff7a85`             | `#a41e38`             |
| `--mr-success`          | Completed / active grant           | `#39f2a0`             | `#006441`             |
| `--mr-focus`            | Keyboard `:focus-visible` outline  | `#c9a8ff`             | `#5d2aa3`             |
| `--mr-ink`              | Legacy alias for `--mr-on-accent`  | `#06130d`             | `#ffffff`             |
| `--mr-backdrop`         | Modal / drawer scrim               | `rgb(3 7 8 / 76%)`    | `rgb(15 34 32 / 48%)` |
| `--mr-grid-glow`        | Subtle header/login radial shimmer | `rgb(0 255 136 / 6%)` | `rgb(0 104 68 / 5%)`  |

Soft tints (`--mr-accent-soft`, `--mr-accent-border`, `--mr-header-rule`, `--mr-accent-secondary-soft`, `--mr-info-soft`, `--mr-warn-soft`, `--mr-error-soft`, `--mr-success-soft`) pair with solid borders and icons.

### Interactive State Layers

| Token                         | Role                              | Dark                     | Light                 |
| ----------------------------- | --------------------------------- | ------------------------ | --------------------- |
| `--mr-state-hover`            | Neutral hover wash                | `rgb(232 244 248 / 7%)`  | `rgb(15 34 32 / 6%)`  |
| `--mr-state-pressed`          | Active press / pointer-down wash  | `rgb(232 244 248 / 12%)` | `rgb(15 34 32 / 11%)` |
| `--mr-state-selected`         | Selected row / chip / nav wash    | `rgb(0 255 136 / 14%)`   | `rgb(0 104 68 / 12%)` |
| `--mr-state-disabled-opacity` | Opacity multiplier on disabled UI | `0.48`                   | `0.48`                |

### Semantic On-Colors

| Token             | Paired Fill    | Dark      | Light     |
| ----------------- | -------------- | --------- | --------- |
| `--mr-on-accent`  | `--mr-accent`  | `#06130d` | `#ffffff` |
| `--mr-on-error`   | `--mr-error`   | `#1a0608` | `#ffffff` |
| `--mr-on-warn`    | `--mr-warn`    | `#1a1300` | `#ffffff` |
| `--mr-on-info`    | `--mr-info`    | `#04151c` | `#ffffff` |
| `--mr-on-success` | `--mr-success` | `#05160e` | `#ffffff` |

### 6-Color Telemetry & Chart Series

| Token          | Series Role                      | Dark      | Light     |
| -------------- | -------------------------------- | --------- | --------- |
| `--mr-chart-1` | Primary throughput / active jobs | `#00ff88` | `#006844` |
| `--mr-chart-2` | Secondary I/O / read bandwidth   | `#00d4ff` | `#005f85` |
| `--mr-chart-3` | Queued / metadata normalization  | `#c9a8ff` | `#5d2aa3` |
| `--mr-chart-4` | Review required / pending diffs  | `#ffd700` | `#804600` |
| `--mr-chart-5` | Caution / retry spikes           | `#ff9d3b` | `#9a4300` |
| `--mr-chart-6` | Failed / blocked operations      | `#ff7a85` | `#a41e38` |

Never rely on color alone: pair every status badge, chart legend item, and validation message with an icon/glyph and localized text (`en`/`es`/`ca`).

---

## 4. Hybrid Local Typography & Full Type Ramp

All custom fonts are stored locally under `brand/fonts/` (mirrored to `apps/web/public/fonts/`). External font CDNs are prohibited.

| Family              | Local Source                            | License     | Assigned Roles                                     |
| ------------------- | --------------------------------------- | ----------- | -------------------------------------------------- |
| `'Allerta Stencil'` | `AllertaStencil-Regular.woff2`          | SIL OFL 1.1 | Command banner kicker, hero/page display titles    |
| `'Cascadia Code'`   | `CascadiaCode.ttf` (variable `100–900`) | SIL OFL 1.1 | Nav, breadcrumbs, KPIs, tables, badges, paths, IDs |
| `system-ui` stack   | OS native sans-serif                    | System      | Form labels/inputs, long prose, dialogs, notices   |

### Full Type Ramp (at `--density-scale: 1`)

| Style Role      | Token / CSS Class  | Family            | Base Size | Weight | Line Height | Tracking | Notes                                |
| --------------- | ------------------ | ----------------- | --------- | ------ | ----------- | -------- | ------------------------------------ |
| Display / Hero  | `--mr-font-h1`     | `Allerta Stencil` | `28px`    | `400`  | `1.18`      | `0.04em` | Main page titles, login hero         |
| Brand Command   | `--mr-font-md`     | `Allerta Stencil` | `17px`    | `400`  | `1.0`       | `0.08em` | Tall header command-center kicker    |
| KPI Numeral     | `--mr-font-kpi`    | `Cascadia Code`   | `30px`    | `700`  | `1.1`       | `0`      | `font-variant-numeric: tabular-nums` |
| H2 (Section)    | `--mr-font-md`     | `Cascadia Code`   | `17px`    | `600`  | `1.25`      | `0.01em` | Card/panel headings                  |
| H3 (Subheading) | `--mr-font-sm`     | `Cascadia Code`   | `13.5px`  | `600`  | `1.25`      | `0.06em` | Uppercase section dividers           |
| Body            | `--mr-font-base`   | `system-ui`       | `15px`    | `400`  | `1.5`       | `0`      | Forms, descriptions, dialog copy     |
| Body Small      | `--mr-font-sm`     | `system-ui`       | `13.5px`  | `400`  | `1.45`      | `0`      | Secondary descriptions, table prose  |
| UI Label        | `--mr-font-sm`     | `Cascadia Code`   | `13.5px`  | `500`  | `1.2`       | `0.02em` | Buttons, nav items, tabs             |
| Caption / Badge | `--mr-font-xs`     | `Cascadia Code`   | `12px`    | `600`  | `1.15`      | `0.04em` | Pills, table headers, breadcrumbs    |
| Technical Mono  | `.mr-mono`, `code` | `Cascadia Code`   | inherits  | `400`  | `1.4`       | `0`      | **Ligatures strictly OFF**           |

### Readability & Truncation Rules

- **Ligatures off:** `.mr-mono`, `code`, `pre`, `kbd`, and `.mr-technical` apply `font-variant-ligatures: none; font-feature-settings: 'liga' 0, 'calt' 0;` so `!=`, `=>`, `//`, `/*` render literally on paths, regexes, hashes, and IDs.
- **Prose measure:** Keep body paragraphs and error explanations capped around **`68ch`** (`max-width: 68ch`) for comfortable scanning on wide monitors.
- **Truncation:** Never truncate error messages or safety-critical paths in confirmation dialogs. Single-line nav items or table cells that use `text-overflow: ellipsis` must expose full text via tooltip or detail view.
- **Numbers:** Always enable `font-variant-numeric: tabular-nums` in KPI cards, paginators, file sizes, durations, and numeric columns.

---

## 5. Proportional 3-Level Density Scale (`--density-scale`)

MovieRecord ships three harmonized scales. Changing `--density-scale` scales typography, line-height, spacing, controls, form field min-widths, icons, avatars, and radii together so layouts remain balanced.

> [!NOTE]
> **Prototype Studio v3 proposal:** `compact` (`0.75`), `standard` (`1.0`, default), and `spacious` (`1.15`) replace `comfy` (`0.85`), with tolerant read migration `comfy` → `compact`. Material M3 has no `+1` density scale, so `apps/web` and `apps/backend` remain on `standard`/`comfy`/`compact` until the post-prototype sync tracked in [backlog.md](backlog.md).

| Token / Dimension          | `compact` (`0.75`, M3 `-2`) | `standard` (`1.0`, M3 `0`) | `spacious` (`1.15`, custom token) | Floor / Guard   |
| -------------------------- | --------------------------- | -------------------------- | --------------------------------- | --------------- |
| `--density-scale`          | `0.75`                      | `1`                        | `1.15`                            | `:root` only    |
| `--mr-line-height`         | `1.35`                      | `1.5`                      | `1.6`                             | —               |
| `--mr-font-base`           | `11.25px`                   | `15px`                     | `17.25px`                         | —               |
| `--mr-font-sm`             | `10.13px`                   | `13.5px`                   | `15.53px`                         | —               |
| `--mr-font-xs`             | `9px`                       | `12px`                     | `13.8px`                          | —               |
| `--mr-font-h1`             | `21px`                      | `28px`                     | `32.2px`                          | —               |
| `--mr-control-height`      | `30px`                      | `40px`                     | `46px`                            | `max(24px, …)`  |
| `--mr-control-height-sm`   | `25.5px`                    | `34px`                     | `39.1px`                          | `max(24px, …)`  |
| `--mr-field-min-width`     | `180px`                     | `240px`                    | `276px`                           | `min(100%, …)`  |
| `--mr-icon-size`           | `14px`                      | `18px`                     | `20.7px`                          | `max(14px, …)`  |
| `--mr-avatar-size`         | `31.5px`                    | `42px`                     | `48.3px`                          | `max(30px, …)`  |
| `--mr-header-height-tall`  | `66px`                      | `88px`                     | `101.2px`                         | `max(46px, …)`  |
| `--mr-header-height-short` | `40.5px`                    | `54px`                     | `62.1px`                          | `max(40px, …)`  |
| `--mr-header-logo-tall`    | `172.5px`                   | `230px`                    | `264.5px`                         | `max(135px, …)` |
| `--mr-header-logo-short`   | `133.5px`                   | `178px`                    | `204.7px`                         | `max(120px, …)` |
| `--mr-space-4`             | `12px`                      | `16px`                     | `18.4px`                          | —               |

### Non-Scaled Invariants

- `--mr-sidebar-width: 236px` and `--mr-sidebar-collapsed-width: 64px` remain fixed across scales (inner items scale harmoniously).
- `--mr-minimum-target: 24px` guards clickable heights.
- Focus ring thickness (`2px solid var(--mr-focus)` with `2px` offset) never shrinks.

### Anti-Patterns

- Never use `transform: scale()` or CSS `zoom` to implement density.
- Never nest `--density-scale` multipliers inside child components; multiply once at `:root`.
- Never shrink body inputs below legible sizes on touch phones where single-column reflow applies.

---

## 6. Spacing Scale, Breakpoints, Shell, Layouts & Z-Index

### Spacing Scale (at `standard` `1.0`)

| Token            | Base Value | Usage                                  |
| ---------------- | ---------- | -------------------------------------- |
| `--mr-space-1`   | `4px`      | Tight icon-text gaps, label-input gaps |
| `--mr-space-1-5` | `6px`      | Button inner padding, compact rows     |
| `--mr-space-2`   | `8px`      | Inline action rows, chip spacing       |
| `--mr-space-2-5` | `10px`     | Table cell vertical padding, list gaps |
| `--mr-space-3`   | `12px`     | Form grid gutters, card inner gaps     |
| `--mr-space-4`   | `16px`     | Panel padding, section stacks          |
| `--mr-space-5`   | `20px`     | Header inline padding, heading margin  |
| `--mr-space-6`   | `24px`     | Main horizontal padding, login card    |
| `--mr-space-8`   | `32px`     | Main bottom clearance, hero card top   |
| `--mr-space-10`  | `40px`     | Large layout section breaks            |
| `--mr-space-12`  | `48px`     | Hero / empty-state vertical breathing  |

### Responsive Breakpoints

| Breakpoint | Range             | Shell Behavior                                            |
| ---------- | ----------------- | --------------------------------------------------------- |
| `xs`       | `< 480px`         | Single-column forms, mobile drawer nav, compact header    |
| `sm`       | `480px – 859px`   | Drawer nav toggle, `.brand-command` hidden, stacked tools |
| `md`       | `860px – 1199px`  | Persistent collapsible left sidebar, auto-fit form grids  |
| `lg`       | `1200px – 1599px` | Full Command Center layout (`max-width: 1480px` content)  |
| `xl`       | `≥ 1600px`        | Wide monitor cap with balanced horizontal breathing       |
| TV 10-foot | `16:9` (`cqw`)    | Fluid `container-type: inline-size` card/type scaling     |

### Command Center Shell & Page Layout Templates

```mermaid
flowchart TB
  H["Header (sticky, overflow-x: clip)\ntall ~88px w/ optional scroll-shrink | short ~54px\nmr-brand-logo · Command Kicker · Avatar-only Menu"]
  subgraph Body["Workspace Grid"]
    S["Left Sidebar (236px | 64px rail)\nIndependent of --density-scale"]
    M["Main Content\nBreadcrumbs · Page Heading · Actions · Workspace View"]
  end
  F["Centered Corporate Footer\n© 2026 MovieRecord"]
  H --> Body --> F
```

Standard page templates:

1. **Dashboard Overview:** KPI ribbon (`kpi-grid`) + quick-access card grid (`card-grid`).
2. **List / Table Explorer:** Toolbar (search + filters + primary action) + `grid-card` with local horizontal scroll + paginator.
3. **Tree / Storage Browser:** Root cards → directory table with breadcrumb path trail + read-only path pill + copy deep-link.
4. **Master-Detail / Profile:** Tabbed or split card layout with synchronized live preview / JSON inspector.
5. **Auth / Entry Gate:** Centered `login-card` with hero `mr-brand-logo`, kicker, heading, feedback slot, and single primary button.
6. **10-Foot TV Preview:** Full-bleed `16:9` backdrop stage (`cqw` units) + horizontal card strip, strictly read-only.

### Z-Index Scale

| Token             | Value  | Assigned Layer                         |
| ----------------- | ------ | -------------------------------------- |
| `--mr-z-base`     | `0`    | Document flow                          |
| `--mr-z-sticky`   | `10`   | Sticky table headers, inline sub-navs  |
| `--mr-z-header`   | `20`   | Sticky Command Center header           |
| `--mr-z-studio`   | `30`   | Prototype UX Studio bar                |
| `--mr-z-dropdown` | `40`   | Account menu, select popovers          |
| `--mr-z-drawer`   | `60`   | Mobile slide-over navigation drawer    |
| `--mr-z-modal`    | `100`  | Modal dialogs & backdrops              |
| `--mr-z-toast`    | `200`  | Non-blocking status toasts / snackbars |
| `--mr-z-tooltip`  | `1200` | Tooltips & skip-to-content link        |

---

## 7. Shape Scale & 5-Level Elevation Ladder

### Shape Scale (scaled by `--density-scale`)

| Token              | Base Formula                        | Standard (`1.0`) | Usage                               |
| ------------------ | ----------------------------------- | ---------------- | ----------------------------------- |
| `--mr-radius-none` | `0px`                               | `0px`            | Flush splits, inset table headers   |
| `--mr-radius-xs`   | `calc(3px * var(--density-scale))`  | `3px`            | Progress tracks, tiny tags, chips   |
| `--mr-radius-sm`   | `calc(5px * var(--density-scale))`  | `5px`            | Inputs, buttons, nav items, banners |
| `--mr-radius`      | `calc(8px * var(--density-scale))`  | `8px`            | Cards, panels, dialogs, menus       |
| `--mr-radius-lg`   | `calc(10px * var(--density-scale))` | `10px`           | Hero cards, TV stage container      |
| `--mr-radius-xl`   | `calc(14px * var(--density-scale))` | `14px`           | Large showcase frames               |
| `--mr-radius-pill` | `999px`                             | `999px`          | Status pills, avatars, badges       |

### 5-Level Elevation Ladder

| Level | Representation                                                 | Usage                                 |
| ----- | -------------------------------------------------------------- | ------------------------------------- |
| 0     | Flat `--mr-surface-sunken` or `--mr-bg`, no shadow             | Canvas, recessed code/JSON panes      |
| 1     | `--mr-surface` + `1px solid var(--mr-border)`                  | Standard cards, panels, data tables   |
| 2     | `--mr-surface-raised` + `1px solid var(--mr-border-strong)`    | Sticky headers, active popups, inputs |
| 3     | `--mr-surface` + `var(--mr-shadow-elevated)`                   | Dropdown menus, autocomplete panels   |
| 4     | `--mr-surface` + `var(--mr-shadow-elevated)` + `--mr-backdrop` | Modal dialogs, confirmation overlays  |

---

## 8. Motion, Choreography & 20-Effect Starfield Glitch Logo

### Duration & Easing Tokens

| Token                | Value                        | Usage                                   |
| -------------------- | ---------------------------- | --------------------------------------- |
| `--mr-dur-instant`   | `80ms`                       | Hover/focus color ticks, press feedback |
| `--mr-dur-fast`      | `150ms`                      | Menu reveal, chevron rotate, pill state |
| `--mr-dur-normal`    | `220ms`                      | Header scroll-shrink, drawer transition |
| `--mr-dur-slow`      | `360ms`                      | Dialog entrance, subtle panel shifts    |
| `--mr-ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | General state transitions               |
| `--mr-ease-enter`    | `cubic-bezier(0, 0, 0.2, 1)` | Entering overlays / reveals             |
| `--mr-ease-exit`     | `cubic-bezier(0.4, 0, 1, 1)` | Dismissing overlays / collapses         |

### Live-SVG-Hydrated 20-Effect Starfield Glitch Logo

Inspired by `/workspaces/MovieRecord/starfield/files/title-effects.js` and `styles.css`, adapted to animate the **live official `brand/movierecord.svg`** without ever hardcoding stale SVG paths:

1. **Zero-FOUC first paint:** Render `<img class="mr-brand-logo__fallback" src="..." alt="MovieRecord" />` immediately.
2. **Singleton fetch & sanitize:** Fetch `/brand/movierecord.svg` (Angular) or `brand/movierecord.svg` → `../brand/movierecord.svg` fallback (`prototypes/`) once per session via a cached `Promise<string>`. Parse with `DOMParser('image/svg+xml')`, reject `<parsererror>`, and strip `<sodipodi:namedview>`, `<metadata>`, and any `<script>`.
3. **Unique per-instance IDs:** Prefix every `id` with `${uid}-<oldId>` and rewrite all `url(#oldId)` (across `fill`, `stroke`, `filter`, `clip-path`, `mask`, inline `style`) plus both `href` and `xlink:href` references.
4. **Auto-discovered targets via live `getBBox()`:**
   - Ribbon `<g>` (`bbox.x < 180`): single cohesive target (`role="ribbon"`).
   - Wordmark `<g>` (`bbox.x >= 180`): direct `<path>`/`<use>` children sorted left-to-right (`transform-box: fill-box; transform-origin: center center`).
   - Standalone sparkle `<path>`: appended at the end of flip/wave sequences (`role="sparkle"`).
5. **Multi-layer stage inside the same `<svg>`:**
   - **Layer 1 (behind `#${uid}-core`):** Pixel-block `<rect>`s generated from live `getBBox()`.
   - **Layer 2 (`#${uid}-core`):** Original live SVG artwork.
   - **Layer 3 (in front of `#${uid}-core`):** `<text>` overlay slots derived from `getBBox()`. Wide compound paths (`bbox.width > bbox.height * 1.15`, such as `vi` and `rd`) emit 2 evenly spaced slots.
   - **Layer 4 (ghost clones):** Dual `<use href="#${uid}-core" />` elements tinted via injected `feColorMatrix` filters (`cyan`, `magenta`, `emerald`).
6. **Auto-cycle & safety:** Fisher-Yates shuffle-bag random queue (`5.5–10s` cadence after initial `1.8–4.3s` delay). Automatically pauses when the tab is hidden or `prefers-reduced-motion: reduce` is active. Manual triggers always run immediately on click.
7. **Scroll-shrink stability & exact pivot:** `.site-header` uses `overflow-x: clip` and keeps the logo container aspect-locked (`aspect-ratio: 580 / 124`) so header `tall`/`short` transitions never jump or clip horizontally. Every discovered target anchors `transform-box: view-box` with explicit `transform-origin: <cx>px <cy>px` from live `getBBox()` so flips, mirrors, and degauss rotations stay pinned on every glyph's exact center.

### Theme-Calibrated Glitch Tokens

| Token                   | Dark Value         | Light Value           |
| ----------------------- | ------------------ | --------------------- |
| `--mr-glitch-cyan`      | `#00f3ff`          | `#006d80`             |
| `--mr-glitch-magenta`   | `#ff0055`          | `#b0003a`             |
| `--mr-glitch-green`     | `#00ff88`          | `#00704a`             |
| `--mr-glitch-blend`     | `screen`           | `multiply`            |
| `--mr-glitch-scanline`  | `rgb(0 0 0 / 58%)` | `rgb(15 34 32 / 22%)` |
| `--mr-glitch-beam-core` | `#e8f4f8`          | `#0f2220`             |
| `--mr-glitch-invert-bg` | `#e8f4f8`          | `#0f2220`             |
| `--mr-glitch-hot-glow`  | `#ffffff`          | `#006844`             |

### Complete 20-Effect Registry

| #   | Effect ID            | Label                    | Family    | Approx Duration | Primary Layer / Technique                            |
| --- | -------------------- | ------------------------ | --------- | --------------- | ---------------------------------------------------- |
| 1   | `character-swap`     | Character swap           | Text-Swap | `360 ms`        | Layer-3 random glyph swap + core jitter              |
| 2   | `sequential-flip`    | Sequential flip          | Glyph     | `~1,800 ms`     | Staggered `rotate(180deg)` across wordmark + sparkle |
| 3   | `single-flip`        | Single letter flip       | Glyph     | `860 ms`        | One random target flipped + reset jitter             |
| 4   | `text-scramble`      | Text scramble (decode)   | Text-Swap | `880 ms`        | Layer-3 frame-by-frame decode glyphs                 |
| 5   | `rgb-split`          | RGB chromatic split      | Signal    | `760 ms`        | Layer-4 cyan/magenta offset slices + jitter          |
| 6   | `vhs-skew`           | VHS tracking skew        | Signal    | `840 ms`        | Horizontal skew wave + opposing ghost bands          |
| 7   | `crt-flicker`        | CRT signal flicker       | CRT       | `760 ms`        | Brightness dip pulses + random dimmed glyphs         |
| 8   | `slice-tear`         | Horizontal slice tear    | Signal    | `720 ms`        | 3 bursts of shifted glyphs + hue-rotated slices      |
| 9   | `mirror-wave`        | Mirror wave              | Glyph     | `~1,100 ms`     | Left-to-right `scaleX(-1)` wave                      |
| 10  | `double-mirror-wave` | Double mirror wave       | Glyph     | `~2,000 ms`     | Forward then reverse `scaleX(-1)` wave               |
| 11  | `crt-scanlines`      | CRT scanlines & phosphor | CRT       | `2,750 ms`      | Scrolling scanline overlay + phosphor beam sweep     |
| 12  | `crt-turnoff`        | CRT power collapse       | CRT       | `1,500 ms`      | Vertical/horizontal tube collapse + beam flash       |
| 13  | `crt-degauss`        | CRT degauss wobble       | CRT       | `1,050 ms`      | Damped skew/blur wobble + alternating tilt + ghosts  |
| 14  | `binary-pulse`       | Binary stream pulse      | Text-Swap | `~1,150 ms`     | Layer-3 `0`/`1` rain recovering left-to-right        |
| 15  | `zalgo-corrupt`      | Zalgo corruption         | Text-Swap | `720 ms`        | 3 bursts of combining diacritics on Layer-3 slots    |
| 16  | `hologram-drift`     | Hologram drift           | Signal    | `1,600 ms`      | Cyan hologram tint + scanlines + skew drift          |
| 17  | `neon-buzz`          | Neon buzz & surge        | Signal    | `1,400 ms`      | 8-step dead/hot surge flicker on random targets      |
| 18  | `inverted-strobe`    | Inverted buffer flash    | Signal    | `680 ms`        | 3 brief inverted-polarity buffer flashes             |
| 19  | `ghost-echo`         | Ghost telemetry echo     | Signal    | `1,150 ms`      | Dual trailing ghost `<use>` echoes fading back in    |
| 20  | `pixel-block`        | Pixel block jitter       | Glyph     | `920 ms`        | 4 bursts of Layer-1 pixel `<rect>` blocks + jitter   |

---

## 9. Iconography

- **Grid & stroke:** `24×24` integer `viewBox`, `1.75px` stroke (`currentColor`), `stroke-linecap="round"`, `stroke-linejoin="round"`, `fill="none"`.
- **Single registry:** Angular uses `<mr-icon name="..." [size]="..." />` (`apps/web/src/manager/shared/icon/`). Prototypes keep matching inline SVGs inside `ICONS` in `prototypes/panel.js`.
- **Zero external icon fonts:** Never import Material Icons font, Font Awesome, or remote CDN sprites.
- **Sizing:** Inherit `--mr-icon-size` (`14px` compact floor, `18px` standard, `20.7px` spacious). Icon-only buttons always carry an `aria-label` and readable title/tooltip.

---

## 10. Component Catalog, State Matrix & M3 Boundary

### Core Component Catalog (18 Components)

1. `mr-brand-logo` — Live-SVG-hydrated 20-effect Starfield Glitch Logo (`header` / `hero`).
2. `mr-header` — Sticky Command Center header (`tall`/`short` + optional scroll-shrink).
3. `mr-sidebar` — Sticky, independent collapsible navigation rail (`position: sticky` below header height so page scroll never scrolls it out of view) with grouped links and its own expand/collapse toggle (no redundant header hamburger icon).
4. `mr-footer` — Centered corporate footer (`© 2026 MovieRecord`).
5. `mr-breadcrumbs` — Route-driven hierarchical trail above page heading.
6. `mr-page-heading` — Display title, optional badge, subtitle, and right-aligned action row.
7. `mr-icon` — Local `24×24` SVG icon component.
8. `btn` (`.btn`, `--primary`, `--secondary`, `--ghost`, `--danger`, `--sm`, `--icon`) — Consistent outer-height action controls.
9. `form-field` (`.field`, `.form-grid`, typed reactive inputs/selects) — Labels above inputs, hints, error wiring.
10. `status-pill` / `badge` — Always color + glyph/icon + localized text.
11. `feedback` (`mr-feedback`: `info`/`success`/`warn`/`error`) — Inline notice banners with left accent bar.
12. `data-grid` (`mr-data-grid` / `.grid-card`) — Sort/filter toolbar, tabular numerals, local horizontal overflow, zero-based wire / one-based UI paginator.
13. `dialog` (`mr-dialog` / `MatDialog`) — Scrollable body, reachable footer, Escape close, dirty guard, focus restore.
14. `account-menu` (`MatMenu`) — Avatar-only trigger opening profile & logout actions.
15. `kpi-card` — Metric numeral (`tabular-nums`), semantic top border, subtle sparkline.
16. `skeleton` — Subtle shimmer placeholder during async loads.
17. `mr-meter` / `.progress` — Compact dashboard meter (`.mr-meter` / `.mr-meter__track` / `.mr-meter__fill`, avoiding collision with Bootstrap `.progress` flex bars used for striped/animated/indeterminate job telemetry).
18. `tv-stage` — Read-only `16:9` living-room preview using `cqw` units.

### Living-Doc Showroom Rule (`Vista previa === Código`)

In the Design System Showroom (`prototypes/design-system.html` + `ds-showroom.js`), **never** maintain hand-written code snippet strings separately from previews. Every card renders its `Vista previa` and `Código` tabs from the exact same HTML source string via pretty-printing and `textContent` (never `innerHTML`), paired with `Copiar` buttons and structured `Uso y notas` (`es`/`en`/`ca`).

### Universal Interaction State Matrix

| State    | Visual Cue                                    | Keyboard / Interaction                           |
| -------- | --------------------------------------------- | ------------------------------------------------ |
| Default  | Semantic surface + border                     | Reachable via Tab in logical order               |
| Hover    | `--mr-state-hover` or accent border shift     | Pointer cursor on interactive controls           |
| Focus    | `2px solid var(--mr-focus)`, `2px` offset     | `:focus-visible` only (no distracting click box) |
| Active   | `--mr-state-pressed` wash                     | Fires on Enter/Space (buttons)                   |
| Selected | `--mr-state-selected` + accent left/border    | `aria-pressed` / `aria-current="page"`           |
| Disabled | `opacity: var(--mr-state-disabled-opacity)`   | Excluded from activation, `cursor: not-allowed`  |
| Loading  | Skeleton / disabled submit + label            | Prevent duplicate submits                        |
| Error    | `--mr-error` border + icon + text below field | `aria-invalid="true"`, values preserved          |

### Angular Material M3 vs MovieRecord Primitive Boundary

- **Use `@angular/material` + `@angular/cdk` for complex interactive widgets:** `MatMenu`, `MatDialog`, `MatTabs`, `MatSelect`, `MatSlideToggle`, `MatButtonToggle`, `MatTooltip`, CDK overlays/focus traps. Theme them centrally via `--mat-sys-*` in `apps/web/src/styles.scss`.
- **Use lightweight MovieRecord primitives for domain chrome & layout:** `mr-brand-logo`, `mr-header`, `mr-sidebar`, `mr-footer`, `mr-page-heading`, `mr-breadcrumbs`, `mr-icon`, `mr-feedback`, `.kpi-card`, `.status-pill`, and `.btn` utility classes.

---

## 11. Messaging, RFC 9457 Errors, Confirmation Ladder & Localization

### RFC 9457 `ProblemDetail` Error Mapping

| Field / Status            | UI Presentation                                                         |
| ------------------------- | ----------------------------------------------------------------------- |
| `400` / validation errors | Inline field errors mapped under each control; form values preserved    |
| `401` / expired session   | Redirect to sign-in with clear session-expired `mr-feedback` notice     |
| `403` / denied capability | Calm denied banner explaining missing permission (never raw stack)      |
| `404` / missing record    | Contextual empty/not-found state with back/refresh action               |
| `409` / conflict          | Warn/error notice highlighting the duplicate key or stale revision      |
| `5xx` / network offline   | Error banner with **Retry** button and optional `traceId` in `.mr-mono` |

### 3-Tier Destructive Confirmation Ladder

| Tier | Risk Level                | Pattern                                                     |
| ---- | ------------------------- | ----------------------------------------------------------- |
| 1    | Low / easily reversible   | Direct action + Undo toast (`Dismiss` / `Undo`)             |
| 2    | Moderate / state mutation | Standard modal dialog naming exact affected record & impact |
| 3    | High / irreversible batch | Modal showing diff count + explicit typed confirmation word |

### Tone & `en` / `es` / `ca` Formatting

- **Tone:** Direct, calm, technical-without-jargon. Never blame the user.
- **Expansion buffer:** Allow **`+30%`** horizontal breathing room for Spanish (`es`) and Catalan (`ca`) buttons, tabs, and nav labels.
- **Binary sizes:** Use consistent **`MiB` / `GiB` / `TiB`** units (avoid ambiguous MB/GB mixing in production storage metrics).
- **Compact durations:** Format media and job durations concisely (`48m`, `1h 48m`, `04m 12s`).

---

## 12. MovieRecord Domain UX Patterns

1. **Storage & Path Explorer:** Strictly read-only roots with breadcrumb path segments, ligatures-off `.mr-mono` path pills, directory/file badges, local horizontal scroll, and copyable deep-links.
2. **Reviewable Normalization & Diff Plan:** Side-by-side `Current → Proposed` filename table showing affected count, deterministic rule source, and an explicit **Untrusted AI** badge whenever a proposal comes from a model. Nothing mutates disk without explicit approval.
3. **Job Center & Telemetry:** KPI ribbon + filterable job table with status pills (`running`, `queued`, `review`, `error`, `done`), scaled progress bars, cancel/retry controls, and tabular durations.
4. **Media Catalog, Libraries & Web Viewer:** Clear separation between admin routes (`/manager/*`) and viewer/catalog routes. Filter chips preserve state across back-navigation.
5. **Android TV 10-Foot Living-Room System:** Per-profile (`Adult` / `Kids`) read-only preview built on `16:9` aspect ratio with `cqw` typography/spacing, D-pad/arrow focus outlines (`0.35cqw solid #00ff88`), and zero mutation of playback history.

---

## 13. Cross-Browser Synced UI Preferences Contract

Phase 2 persists UI preferences in PostgreSQL **`manager_user.preferences` (`JSONB NOT NULL DEFAULT '{}'::jsonb`)** and mirrors them to `localStorage` (`mr.ui.preferences`). Prototype Studio v3 uses versioned key `mr.proto.preferences` (with tolerant read migration from legacy `mr.prototype.preferences`, mapping `comfy` → `compact`).

```json
{
  "theme": "dark",
  "density": "standard",
  "headerSize": "tall",
  "headerScrollShrink": true,
  "sidebarCollapsed": false,
  "language": "es"
}
```

- **Allowed enums:**
  - `theme`: `"dark" | "dark-gray" | "light" | "light-gray" | "system"` (`dark-gray` and `light-gray` provide pure neutral-gray backgrounds preserving semantic contrast accents)
  - `density`: `"compact" | "standard" | "spacious"` (Prototype Studio v3 proposal; current Phase 2 backend/Angular remain `"standard" | "comfy" | "compact"` with tolerant `comfy` → `compact` migration on read in prototypes)
  - `headerSize`: `"tall" | "short"`
  - `headerScrollShrink`: `boolean`
  - `sidebarCollapsed`: `boolean`
  - `language`: `"en" | "es" | "ca"`
- **Sync flow:**
  1. Hydrate from `localStorage` immediately before first render (zero theme/density flash).
  2. Merge server JSONB preferences on `/api/v1/manager/me` and update `localStorage`.
  3. Apply edits optimistically; revert and show an inline `mr-feedback` error notice if saving fails.

---

## 14. Pragmatic Readability, Ergonomics & Verification

We focus on real-world usability instead of formal certification checklists:

- **Readable contrast:** Keep muted labels comfortably legible on both dark (`#8faeb8`) and light (`#3d5955`) backgrounds; reserve `--mr-border` for dividers only.
- **Keyboard ergonomics:** Logical Tab order, visible `--mr-focus` outline on `:focus-visible`, skip-to-content link, `Escape` closes menus/dialogs, focus returns to the invoking trigger.
- **Sensible click/tap targets:** Guard interactive controls with `--mr-minimum-target: 24px` floor and comfortable spacing on narrow touch screens.
- **Motion comfort:** Honor `prefers-reduced-motion: reduce` for ambient auto-cycling glitch effects, header scroll-shrink transitions, and loading shimmers. Explicit manual clicks in the playground still work.
- **Visual verification checklist** at **`http://localhost:4200/prototypes/panel.html`** (and Angular `apps/web`):
  - Toggle `dark`, `light`, and `system` themes.
  - Step through `compact` (`0.75`), `standard` (`1.0`), and `spacious` (`1.15`) for clipping, baseline alignment, and form column reflow.
  - Test `tall` (including scroll-shrink) vs `short` header and expanded vs collapsed sidebar.
  - Switch `es` / `en` / `ca` to spot label overflow or wrapping issues.
  - Test all 20 effects in the **Starfield Glitch Logo Playground** under both `dark` and `light` themes.
  - Resize down to mobile (`< 860px` / `< 480px`) and verify table overflow stays local.

---

## V6.4 Updates (Z-Index, Sidebar Footer, Normalized Components & Optimus UI)

- **Z-index contract:** `--mr-z-backdrop: 90` is strictly below `--mr-z-modal: 100` (never use raw numeric fallback `1040`).
- **Sidebar footer & portal tooltips:** `.mr-sidebar__toggle` is pinned to the bottom (`margin-top: auto`), shows an expand icon when collapsed, keeps horizontal group dividers visible, and renders tooltips in a fixed portal layer (`#mr-shell-tooltip`, `z-index: var(--mr-z-tooltip)`).
- **Tabs & subtitles:** all tab controls use rounded top corners (`var(--mr-radius-sm) var(--mr-radius-sm) 0 0`); every page renders a concise section subtitle under `<h1>`.
- **Normalized component suite:** `MovieRecordDataGrid` (`10/25/50/100`, icon-only actions), flat `TreeTable` + `MovieRecordSorter`, `MovieRecordTagPicker` (`InputTags` w/ `+` popover & Master confirm dialog), 3-group `MovieRecordFilterBar`, `MovieRecordFolderTreePicker`, `MovieRecordPreviewDrawer` (embedded compact player), and `TripleConfirm`.
- **Design System Showroom:** secondary sticky sidebar menu inside `<main>` with search, `#hash` deep-links, PrimeNG-style `Props / Options` tables inside `Props y Uso`, and 7 proposed **Optimus UI (`@openng/optimus-ui`)** component entries (`Splitter`, `Timeline`, `PickList`, `Knob`, `Rating`, `Fieldset`, `Toolbar`).
