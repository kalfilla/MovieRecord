---
name: movierecord-design-system
description: >-
  MovieRecord Starfield Command Center Design System v2 reference and checklist.
  Activate whenever creating, modifying, or reviewing UI components, CSS/SCSS tokens,
  PrimeNG v22 + Tailwind CSS v4 token presets, prototypes, the 20-effect Starfield Glitch Logo,
  9 Starfield themes + system, proportional density scales (compact/standard/spacious),
  or header/sidebar/footer layouts.
---

# MovieRecord Design System Skill (v2)

Use [docs/design-system.md](../../../docs/design-system.md) as the canonical 14-section specification and [prototypes/layout/tokens.css](../../../prototypes/layout/tokens.css) + [apps/web/src/styles.scss](../../../apps/web/src/styles.scss) as the 1:1 token sources. `prototypes/` is frozen as the visual spec; `/manager/design-system` is the live Angular Design System + Theme Studio vertical (`admin`/`dev`).

## Quick Invariants

1. **3-Tier Tokens in 1:1 Parity**: Never hardcode hex colors, pixel paddings, or ad-hoc font sizes in feature components. Update both `prototypes/tokens.css` and `apps/web/src/styles.scss` when changing `--mr-*` tokens. Deduplicate light-theme tokens in SCSS via `@mixin mr-light-tokens`.
2. **Surface, State, On-Color & Chart Layers**: Use the 5-step surface ladder (`--mr-surface-sunken`, `--mr-bg`, `--mr-surface`, `--mr-surface-raised`, `--mr-surface-overlay`), state layers (`--mr-state-hover/pressed/selected/disabled-opacity`), semantic on-colors (`--mr-on-*`), chart series (`--mr-chart-1..6`), and z-index/motion tokens (`--mr-z-*`, `--mr-dur-*`, `--mr-ease-*`).
3. **Proportional 3-Level Scale (`--density-scale`)**:
   - `compact`: `0.75` / line-height `1.35`
   - `standard`: `1.0` / line-height `1.5` (default)
   - `spacious`: `1.15` / line-height `1.6`
   - Typography, line-height, spacing, controls, `--mr-field-min-width`, icons, avatars, and radii scale proportionally together. Never use global `transform: scale()` or nest multipliers. Keep `--mr-minimum-target: 24px`. Maintain tolerant `comfy` → `compact` read migration across SPA and backend JSONB.
4. **Command Center Shell**:
   - `tall` (`~88px` with optional scroll-shrink) vs `short` (`~54px`) header with `overflow-x: clip`, syncing `--mr-header-h` dynamically.
   - Sticky independent collapsible left sidebar (`position: sticky; top: var(--mr-header-h)`, `236px` / `64px` fixed rail widths). Left-aligned brand with live-SVG glitch logo; NO redundant hamburger beside the title (mobile overlay sidebar opens from the avatar menu).
   - Avatar-only account trigger in header housing quick controls; centered `© 2026 MovieRecord` footer.
   - **Bootstrap `.progress` collision rule:** Keep Bootstrap `.progress` strictly as `display: flex; width: 100%; overflow: hidden` with `background-color` on `.progress-bar` (never `background:` shorthand on striped bars). Name custom compact dashboard meters `.mr-meter` / `.mr-meter__track` / `.mr-meter__fill`.
5. **Hybrid Local Typography**:
   - `'Allerta Stencil'` (local `AllertaStencil-Regular.woff2`) for display/hero headings and command kicker.
   - `'Cascadia Code'` (local `CascadiaCode.ttf`) for nav, metrics (`tabular-nums`), badges, table headers, paths, IDs. Disable ligatures (`font-variant-ligatures: none; font-feature-settings: 'liga' 0, 'calt' 0;`) on literal paths, hashes, regexes, and IDs.
   - `system-ui` sans-serif for forms and prose (cap long prose at `68ch`).
6. **Live-SVG-Hydrated 20-Effect Starfield Glitch Logo**:
   - Never hardcode stale SVG paths. Render `<img>` fallback immediately, fetch `movierecord.svg` once via singleton cache, sanitize with `DOMParser`, rewrite every `id`/`url(#...)`/`href`/`xlink:href`, auto-discover ribbon/wordmark/sparkle targets via `getBBox()`, and run all 20 effects across dark & light `--mr-glitch-*` tokens.
   - Pause ambient auto-cycling when tab is hidden or `prefers-reduced-motion: reduce`; keep manual clicks active. Use `transform-box: view-box` for mirror/slice transforms so glyphs stay aligned.
7. **Angular 22 + PrimeNG v22 + Tailwind CSS v4 Discipline**:
   - Map PrimeNG `--p-*` semantic tokens (`starfield.preset.ts`) and Tailwind v4 `@theme` utilities to `--mr-*` in `apps/web/src/styles.scss`. Never mix `@angular/material`, `@openng/optimus-ui`, or Bootstrap in `apps/web`.
   - Use external `.ts`, `.html`, `.scss` files, standalone components, zoneless CD, `inject()`, `input()`/`output()`, signals/computed, built-in control flow (`@if`/`@for`/`@switch` with `track`), and typed reactive forms.
8. **Pragmatic Verification Checklist**:
   - Check all 9 themes + `system` (`dark`, `dark-gray`, `light`, `light-gray`, `light-atelier`, `office-daylight`, `nordic-paper`, `swiss-grid`, `slate-dusk`, `system`) legibility (keeping semantic accent/contrast tokens consistent across slate, warm, and neutral-gray variants); every token in `tokens.css` (including `--mr-surface` and header/sidebar backgrounds) must appear in the live `/manager/design-system` vertical alongside frozen `prototypes/`.
   - **Control alignment:** Use real `<button type="button">` elements (triggering hidden `<input type="file">` programmatically) instead of styling `<label>` as `.btn`, and enforce `inline-flex; align-items: center; min-height: var(--mr-control-height-sm); line-height: 1` on all `.btn` controls.
   - **Standard DataGrid contract:** Reusable grid provides clickable rows (detail drawer/navigation), keyboard activation, sort `ASC`/`DESC`, and pagination selector (`10 / 25 / 50 / 100`).
   - **Role-separated navigation:** Keep `Perfil` (`profile`, `viewer-profiles`) separate from `Administración` (`users`, `masters`, `system-health`, visible to `admin` only — UI visibility ≠ server authorization).
   - **CRON / live formula previews:** Always place generated technical expressions (CRON, regex, paths) on a dedicated stacked row below human-readable summaries and sort weekday lists chronologically (`Mon → Sun`).
   - **Z-index token contract:** Always define `--mr-z-backdrop` strictly below `--mr-z-modal` in `tokens.css` (`90 < 100`); never use raw numeric fallback z-indexes (`1040`) higher than `--mr-z-modal`.
   - **Sidebar footer & tooltips:** Pin the sidebar collapse/expand link to the bottom footer (`margin-top: auto`), swap to an expand icon when collapsed, preserve horizontal group dividers, and render collapsed item tooltips in a fixed/portal layer at `--mr-z-tooltip`.
   - **Tabs & subtitles:** Round top corners on all tab controls (`var(--mr-radius-sm) var(--mr-radius-sm) 0 0`) and include a concise section subtitle under every page `<h1>`.
   - **Mandatory `← Volver` & dynamic breadcrumbs:** Place every `← Volver` button in `.mr-page-head__actions` (top-right, never top-left). Update the shell breadcrumb via `shell.setBreadcrumb(...)` on every drill-in view, tab, wizard step, explorer subfolder, profile, or container inspection.
   - **DataGrid card container, avatars & pills:** Never mount `MovieRecordDataGrid` inside a card with `padding: 0` (always `padding: var(--mr-space-4)`). Give every avatar `flex-shrink: 0; aspect-ratio: 1 / 1;` and every status pill/badge `white-space: nowrap; display: inline-flex; align-items: center; justify-content: center;`.
   - **Persistent tree state & no dev simulators in feature pages:** Interactive tree components (`FolderTreePicker`, `SelectableExplorer`) must preserve `expanded` nodes and `scrollTop` across re-renders. Keep UI State Simulators strictly inside `design-system.html`, and extract page styles into `prototypes/pages/<page>.css` (no inline `<style>` blocks).
   - Check `compact`, `standard`, and `spacious` for clipping, overlap, and form column reflow.
   - Check `tall` (with scroll-shrink) and `short` header, expanded/collapsed sidebar, keyboard focus/Escape/restore, and the 20-effect glitch playground at `http://localhost:4200/prototypes/panel.html`.
