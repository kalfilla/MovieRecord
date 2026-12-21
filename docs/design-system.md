---
title: MovieRecord Design System & UX Specification
area: design
status: active
tags:
  - movierecord
  - design-system
  - ux
  - starfield
  - accessibility
---

# MovieRecord Design System & UX Specification

> [!NOTE]
> **Status:** Approved design direction (**Phase 1** implemented in `prototypes/tokens.css` and `prototypes/panel.html`, served on `http://localhost:4202/`). **Phase 2** will refactor `apps/web` to `@angular/material` + `@angular/cdk` M3 theming consuming these exact tokens and add cross-browser JSONB user preference persistence.

MovieRecord's corporate identity combines the official ribbon wordmark ([`brand/movierecord.svg`](../brand/movierecord.svg)) with the **Starfield Command Center** aesthetic (`https://kalfilla.github.io/starfield-wallpaper`): crisp dark command surfaces, high-contrast emerald and cyan telemetry accents, local `Allerta Stencil` + `Cascadia Code` typography, proportional scaling, and strict WCAG 2.2 AA readability.

---

## 1. Brand & Corporate Identity

- **Primary mark:** [`brand/movierecord.svg`](../brand/movierecord.svg) (ribbon icon + wordmark) and [`brand/favicon.svg`](../brand/favicon.svg) for compact marks. Exported raster assets live in `apps/web/public/brand/`.
- **Visual character:** Technical, calm, legible **Command Center** — avoiding noisy retro CRT effects, scanlines, or low-contrast terminal text on dense tables and forms.
- **Account chrome:** Header account menu uses an **avatar-only** circular trigger with visible focus ring and accessible label (`aria-label`). Do not place the user's display name beside the avatar in the header.
- **Footer:** Centered corporate copyright starting in 2026 (`© 2026 MovieRecord`, expanding to `© 2026–YYYY MovieRecord` in subsequent years) with subtle environment/version telemetry.
- **Localization:** All UI chrome, statuses, validation errors, empty states, and tooltips must be localized in **`en`**, **`es`**, and **`ca`**.

---

## 2. Color System (`dark` default, `light`, `system`)

All feature code and prototypes consume semantic `--mr-*` custom properties. Never hardcode raw hex values in feature templates or styles.

### Semantic Color Tokens

| Token                   | Role                             | Dark (default) | Light     | Notes / WCAG Calibration                                                     |
| ----------------------- | -------------------------------- | -------------- | --------- | ---------------------------------------------------------------------------- |
| `--mr-bg`               | Page canvas                      | `#0a0e0f`      | `#eef4f3` | Starfield base canvas                                                        |
| `--mr-surface`          | Panels, cards, dialogs           | `#0f1517`      | `#ffffff` | Starfield `--bg2`                                                            |
| `--mr-surface-raised`   | Hover, headers, table head       | `#162125`      | `#e1ece9` | Elevated surface for contrast                                                |
| `--mr-header-bg`        | Top command header               | `#070d0c`      | `#f5f9f8` | Starfield banner ground                                                      |
| `--mr-sidebar-bg`       | Left navigation rail             | `#0c1214`      | `#e6efed` | Separates rail from canvas                                                   |
| `--mr-border`           | Structural hairlines             | `#1e2d2f`      | `#c4d5d2` | Starfield `--border`                                                         |
| `--mr-border-strong`    | Input & focus-adjacent borders   | `#4a7080`      | `#5a7873` | ≥ 3:1 WCAG 1.4.11 on all surfaces (`#5a7873` light; `#4a7080` dark)          |
| `--mr-text`             | Primary text                     | `#e8f4f8`      | `#0f2220` | Starfield `--white` (~17:1 on `#0f1517`)                                     |
| `--mr-text-muted`       | Secondary labels & metadata      | `#8faeb8`      | `#3d5955` | Calibrated to ~7.8:1 on `#0f1517` (Starfield `#4a7080` fails 4.5:1 for text) |
| `--mr-accent`           | Brand primary / active / running | `#00ff88`      | `#006844` | Starfield `--green`                                                          |
| `--mr-accent-secondary` | Telemetry / links / info accent  | `#00d4ff`      | `#005f85` | Starfield `--cyan`                                                           |
| `--mr-info`             | Informational state              | `#5ad7ff`      | `#005790` | Paired with info icon + label                                                |
| `--mr-warn`             | Warning / needs review           | `#ffd700`      | `#804600` | Starfield `--yellow`                                                         |
| `--mr-orange`           | High attention / caution         | `#ff9d3b`      | `#9a4300` | Calibrated from Starfield `--orange`                                         |
| `--mr-error`            | Error / destructive              | `#ff7a85`      | `#a41e38` | Calibrated for AA contrast on `#0f1517`                                      |
| `--mr-success`          | Completed / active grant         | `#39f2a0`      | `#006441` | Paired with check icon + label                                               |
| `--mr-focus`            | Keyboard `:focus-visible` ring   | `#c9a8ff`      | `#5d2aa3` | Harmonized with Starfield `--purple`                                         |
| `--mr-ink`              | Text on solid `--mr-accent`      | `#06130d`      | `#ffffff` | High contrast primary button ink                                             |

- **`data-theme="system"`** follows `@media (prefers-color-scheme: light)` while defaulting to dark.
- **Non-color cues:** Every status badge, pill, alert, or validation message combines **color + icon + localized text**.

---

## 3. Hybrid Local Typography

All fonts are **hosted locally** under `brand/fonts/` (and mirrored to `apps/web/public/fonts/` via `brand/export.sh`). No external font CDNs are used.

| Role               | Font Family                                                                         | Source File                                              | Usage                                                                                                  |
| ------------------ | ----------------------------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Display / Hero     | `'Allerta Stencil'`                                                                 | `brand/fonts/AllertaStencil-Regular.woff2` (SIL OFL 1.1) | Command-center banner kicker, hero/view display titles (sparingly; keep long titles readable)          |
| Technical / Chrome | `'Cascadia Code'`                                                                   | `brand/fonts/CascadiaCode.ttf` (SIL OFL 1.1)             | Navigation, breadcrumbs, KPI numerals, table headers, badges, progress values, file paths, hashes, IDs |
| Prose / Forms      | `system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif` | OS system stack                                          | Form inputs, labels, descriptions, dialog body copy, notices                                           |

> [!IMPORTANT]
> **Ligatures:** Always disable font ligatures (`font-variant-ligatures: none; font-feature-settings: 'liga' 0, 'calt' 0;`) on literal file paths, regex, hashes, IDs, and technical inputs (`.mr-mono`, `code`, `pre`, `kbd`, `.mr-technical`) so every glyph matches the raw character.

---

## 4. Proportional 3-Level Scale Contract (`--density-scale`)

MovieRecord adopts **standard plus two tighter scales** (matching `evolWars` v3's proven token pattern). Lowering the scale reduces **typography, line-height, spacing, control heights, form field min-widths, icons, avatars, radii, and table/dialog paddings proportionally together** — so smaller text automatically fits more fields per row without awkward wide boxes or excess whitespace.

| Level              | `data-density` | `--density-scale` | `--mr-line-height` | Material M3 `density` | Base Font (`--mr-font-base`) | Control Height (`--mr-control-height`) | Field Min-Width (`--mr-field-min-width`) |
| ------------------ | -------------- | ----------------- | ------------------ | --------------------- | ---------------------------- | -------------------------------------- | ---------------------------------------- |
| Standard (default) | `standard`     | `1`               | `1.5`              | `0`                   | `15px`                       | `40px`                                 | `240px`                                  |
| Comfy              | `comfy`        | `0.85`            | `1.4`              | `-1`                  | `12.75px`                    | `34px`                                 | `204px`                                  |
| Compact            | `compact`      | `0.70`            | `1.35`             | `-2`                  | `10.5px`                     | `28px`                                 | `168px`                                  |

Rules:

- Compute scaled tokens with `calc(<base> * var(--density-scale))` and guard interactive heights with `max(var(--mr-minimum-target), calc(... * var(--density-scale)))` where `--mr-minimum-target: 24px`.
- Never use global `transform: scale()` or CSS `zoom` as a layout fix.
- Never compound `--density-scale` inside nested components (scale multiplies once at `:root`).
- Avoid forcing desktop minimums on touch viewports; narrow screens reflow cleanly to single-column layouts.

---

## 5. Command Center Shell & Configurable Header

```mermaid
flowchart TB
  H["Header (tall ~88px w/ optional scroll-shrink | short ~54px)\nMovieRecord SVG · Telemetry Status · Avatar-only Menu"]
  subgraph Body["Workspace Grid"]
    S["Left Sidebar (expanded | collapsed icon rail)\nIndependent of --density-scale"]
    M["Main Content\nBreadcrumbs · Page Heading · Actions · Cards / Forms / Grids"]
  end
  F["Centered Corporate Footer\n© 2026 MovieRecord · Version / Environment"]
  H --> Body --> F
```

- **Header (`data-header-size`):**
  - `tall` _(default)_: `calc(88px * var(--density-scale))` Starfield command-center height with prominent wordmark and subtle status rail. Supports optional `headerScrollShrink` (prototype toggles `.is-shrunk` on the header once `window.scrollY > 24`, smoothly transitioning to the `short` height and respecting `prefers-reduced-motion`).
  - `short`: `calc(54px * var(--density-scale))` compact operational bar.
- **Left Sidebar:** Persists `sidebarCollapsed` and keeps rail widths (`236px` / `64px`) **independent** of `--density-scale`, while inner item heights/fonts/icons scale harmoniously with the active density. Grouped collapsible sections in expanded mode; icon-only rail with accessible tooltips/titles in collapsed mode.
- **Breadcrumbs:** Route-driven trail directly above the page heading inside `<main>`.
- **Footer:** Centered copyright starting in 2026 (`© 2026 MovieRecord`).

---

## 6. Cross-Browser Synced UI Preferences Contract

To keep the interface consistent across browsers, Phase 2 stores preferences in a **JSONB column on the user record** (e.g., `preferences JSONB NOT NULL DEFAULT '{}'::jsonb`) and synchronizes it with `localStorage` (`mr.ui.preferences`; the standalone Phase 1 prototype uses `mr.prototype.preferences` to stay isolated).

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

- **Allowed enum values:**
  - `theme`: `"dark" | "light" | "system"`
  - `density`: `"standard" | "comfy" | "compact"`
  - `headerSize`: `"tall" | "short"`
  - `headerScrollShrink`: `boolean`
  - `sidebarCollapsed`: `boolean`
  - `language`: `"en" | "es" | "ca"`
- **Hydration & sync flow (Phase 2):**
  1. Apply cached `localStorage` values immediately on boot (zero theme/scale flash on login).
  2. On `/api/v1/manager/me`, merge server JSONB preferences over defaults and refresh `localStorage`.
  3. On user edit in Profile or sidebar toggle, update DOM + `localStorage` optimistically and send update to the backend; roll back and display an accessible error notice if persistence fails.

---

## 7. Standard Component & Interaction Patterns

| Pattern                 | Rules                                                                                                                                                                                                                                                                                           |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Buttons & Icon Actions  | One primary action (`--mr-accent`) per logical group. Equivalent adjacent controls share outer height. Icon-only controls require `aria-label` and readable tooltips.                                                                                                                           |
| Forms & Fields          | Labels above inputs (never placeholder-only). Associate errors via `aria-describedby`. Multi-column grids use `repeat(auto-fit, minmax(min(100%, var(--mr-field-min-width)), 1fr))` so lowering `--density-scale` increases usable columns harmoniously. Preserve values on recoverable errors. |
| Data Grids & Pagination | Zero-based wire page / one-based UI display. Align text left, numbers right with `font-variant-numeric: tabular-nums`. Local horizontal overflow inside grid wrapper only (never page-wide). Keep filters aligned and prevent stale responses overwriting newer ones.                           |
| Dialogs                 | Constrained to viewport with scrollable body and reachable footer actions. Copyable deep-link button synchronized with router/history. Trap focus, dismiss on `Escape`, confirm dirty closes, restore focus to trigger on close.                                                                |
| Status Pills & Badges   | Always color + icon + localized label (`active`, `running`, `queued`, `review`, `error`, `completed`).                                                                                                                                                                                          |
| Feedback & States       | Support loading, empty, error, offline, denied, and retry states in `en`/`es`/`ca`.                                                                                                                                                                                                             |

---

## 8. Angular 22 + Material M3 + CDK Implementation Rules (Phase 2)

- Package library: **`@angular/material`** + **`@angular/cdk`** (`22.3.x`, matched to `@angular/core`).
- Single central theme file (`apps/web/src/styles.scss`) mapping `--mat-sys-*` tokens to `--mr-*` semantic tokens and overriding CDK overlays (`mat-menu`, `mat-select`, `mat-dialog`, `mat-tooltip`) with `--density-scale`.
- Architecture: `core/` (auth, api, preferences, i18n), `layout/` (header, sidebar, footer, shell), `shared/` (page-heading, breadcrumbs, data-grid, dialog, feedback, icon, routing helpers), `features/` (lazy-loaded standalone routes).
- Templates & styles in separate external `.html` and `.scss`/`.css` files. Strict TypeScript 6 (`unknown` + narrowing over `any`) and `strictTemplates`.

---

## 9. Accessibility (WCAG 2.2 AA) & Verification

- Contrast: normal text `>= 4.5:1`, large text & relevant UI components `>= 3:1`.
- Keyboard: full traversal with visible `--mr-focus` outline (`:focus-visible`), skip-to-content link, Escape dismissal, and focus restoration.
- Motion: respect `@media (prefers-reduced-motion: reduce)` (disable header shrink transitions and decorative animations).
- Testing matrix: `dark`/`light`/`system` × `standard`/`comfy`/`compact` × `tall`/`short` header × expanded/collapsed sidebar × `en`/`es`/`ca` × desktop & narrow viewports.
- Live prototype showroom: **`http://localhost:4202/panel.html`** (directory index at `http://localhost:4202/`).
