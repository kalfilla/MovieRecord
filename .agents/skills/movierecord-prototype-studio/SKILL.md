---
name: movierecord-prototype-studio
description: >-
  MovieRecord interactive prototype studio workflow for prototypes/ (tokens, Design System
  showroom, 20-effect Starfield Glitch Logo, and NGINX /prototypes/ routing). Activate when
  creating or updating HTML/CSS/JS prototypes under prototypes/ or scripts/serve-prototypes.mjs.
---

# MovieRecord Prototype Studio Skill

Follow [docs/design-system.md](../../../docs/design-system.md) and the `movierecord-design-system` skill for visual tokens, typography, proportional density, and component patterns.

## Status: Frozen Visual Specification

`prototypes/` (`proto 6.9`) is frozen as the read-only visual and behavioral reference for the Angular SPA migration (`V0 → V5`). Do not add jQuery, do not rewrite `prototypes/` to Tailwind/PrimeNG, and do not add new feature work under `prototypes/` unless the user explicitly requests prototyping a brand-new uncharted flow first.

## URLs & Serving

- **Primary (NGINX on port `4200`):**
  - Directory index: `http://localhost:4200/prototypes/`
  - UX Design Studio & Showroom: `http://localhost:4200/prototypes/panel.html`
  - Read-only Brand Assets: `http://localhost:4200/prototypes/brand/`
- **Standalone Fallback (zero-dependency Node helper, default port `4205`):**
  - Run `pnpm run prototypes` (`scripts/serve-prototypes.mjs`) to mirror `/prototypes/` and `/prototypes/brand/` on `127.0.0.1:4205` when NGINX is not running.
- Legacy port `4202` is removed — never add new references to `4202`.

## Implementation Rules

1. **Asset Paths**:
   - Use relative `brand/...` paths in HTML/JS (`brand/favicon.svg`, `brand/movierecord.svg`) and `url('brand/fonts/...')` with `url('../brand/fonts/...')` fallback in CSS so prototypes work across NGINX `4200`, `serve-prototypes.mjs`, and `file://`.
2. **Token Parity & Zero External Requests**:
   - Keep `prototypes/tokens.css` in 1:1 parity with `apps/web/src/styles.scss` (`--mr-*` semantic tokens, 5-step surfaces, state layers, `--mr-chart-1..6`, `--mr-z-*`, `--mr-dur-*`, `--mr-ease-*`, and dark/light `--mr-glitch-*`).
   - Consume CSS tokens exclusively in `prototypes/panel.css` (no arbitrary hardcoded colors or scales).
   - Never add external CDN scripts, stylesheets, or font URLs.
   - **Entry point & shared component CSS:** Keep `prototypes/index.html` redirecting to `panel.html`. Never hide shared component CSS (such as `.mr-brand-logo` / `.mr-logo__*` in `brand-logo.css` or DataGrid styles in `components/data-grid.css`) inside a single page stylesheet (`panel.css`). Always hide `.mr-brand-logo__fallback` when `.is-hydrated` is set so fallback `<img>`/`alt` text never renders beside the hydrated SVG.
   - **Shared catalog store & payload validation:** Before writing a new data parser in `prototypes/`, reuse `prototypes/components/catalog-store.js` (extracted from `storage-explorer.js`, supporting flat path string arrays, `{ path, size }` entries, and `schemaVersion: 2` envelopes with deterministic extension-based size estimates). Verify every loader in Node with a synthetic sample matching the real payload shape (never reading `tests/mockdata-filesystem.json` from disk).
   - **TreeTable & Windows sorting parity:** Align TreeTable visually with `MovieRecordDataGrid` (sticky header, flat rows, vertical tree guide), sync active path when switching Table ↔ Tree, and sort directories before files naturally (`MovieRecordSorter`).
   - **Component normalization:** Reuse `MovieRecordDataGrid`, `MovieRecordTagPicker` (`+` button + Master confirmation), grouped `MovieRecordFilterBar`, `MovieRecordTimeRangePicker`, and `MovieRecordSelectableExplorer` across pages rather than ad-hoc lists/inputs.
   - **Modal vs Detail & conditional scopes:** Keep Create/Edit modals strictly for metadata and Detail views for curation/inspection (no half-editable splits). Hide irrelevant form controls when not applicable (e.g., hide folder tree when `Alcance = Full`). Normalize Master data reads by canonical `code` (`GAME`, `MOVIE`, etc.) and never append hardcoded fallback duplicates.
3. **20-Effect Live-SVG Starfield Glitch Logo**:
   - Reuse [prototypes/brand-logo-glitch.js](../../../prototypes/brand-logo-glitch.js) (`window.MovieRecordLogoGlitch`) rather than duplicating SVG paths. It fetches the live `brand/movierecord.svg`, rewrites Inkscape IDs per instance, auto-discovers glyph targets with `getBBox()`, and runs all 20 Starfield effects cleanly on dark and light themes.
4. **Synthetic Content & Controls**:
   - Use synthetic data only across `en`, `es`, and `ca`.
   - **Multi-page Prototype-First workflow:** Keep dedicated pages (`panel.html`, `storage.html`, `jobs.html`, `libraries.html`, `design-system.html`, `keycloak-login.html`, `profile.html`, `users.html`) sharing `shell.js`, `shell.css`, `i18n.js`, and `capabilities.mock.json` (closed allow-list routing, `UI visibility ≠ authorization` banner). Use versioned `mr.proto.*` `localStorage` keys.
   - **Real Living-Doc Code rule:** In `ds-showroom.js`, never maintain hand-written snippet strings separate from previews. Render `Vista previa` and `Código` from the exact same HTML source via pretty-printing and `textContent` (never `innerHTML`), paired with `Copiar` buttons and 8-section `Uso y notas` (`es`/`en`/`ca`).
   - Test across `dark`/`light`/`system`, `compact`/`standard`/`spacious` (`--density-scale`: `0.75 / 1.0 / 1.15`, tolerant `comfy` → `compact` migration), `tall` (with scroll-shrink) / `short` header, and expanded/collapsed sticky sidebar.
   - Keep practical readability and keyboard ergonomics without heavy WCAG audit ceremony.

## Verification Steps

1. `node --check` on every `.js` file under `prototypes/` and `scripts/serve-prototypes.mjs`
2. `pnpm exec prettier --check prototypes/ scripts/serve-prototypes.mjs` (fix with `--write` if needed).
3. Run a quick loopback smoke check against `scripts/serve-prototypes.mjs` (with an unused `PORT` env var) confirming `/ -> 301`, `/prototypes/ -> 200`, `/prototypes/panel.html -> 200`, and `/prototypes/brand/movierecord.svg -> 200`.
4. Clearly state if visual inspection in a real browser was not performed.
