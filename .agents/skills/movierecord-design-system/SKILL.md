---
name: movierecord-design-system
description: >-
  MovieRecord Starfield Command Center Design System v2 reference and checklist.
  Activate whenever creating, modifying, or reviewing UI components, CSS/SCSS tokens,
  Angular Material M3 overrides, prototypes, the 20-effect Starfield Glitch Logo,
  themes (dark/light/system), proportional density scales (standard/comfy/compact),
  or header/sidebar/footer layouts.
---

# MovieRecord Design System Skill (v2)

Use [docs/design-system.md](../../../docs/design-system.md) as the canonical 14-section specification and [prototypes/tokens.css](../../../prototypes/tokens.css) + [apps/web/src/styles.scss](../../../apps/web/src/styles.scss) as the 1:1 token sources. Live prototype studio: **`http://localhost:4200/prototypes/panel.html`**.

## Quick Invariants

1. **3-Tier Tokens in 1:1 Parity**: Never hardcode hex colors, pixel paddings, or ad-hoc font sizes in feature components. Update both `prototypes/tokens.css` and `apps/web/src/styles.scss` when changing `--mr-*` tokens. Deduplicate light-theme tokens in SCSS via `@mixin mr-light-tokens`.
2. **Surface, State, On-Color & Chart Layers**: Use the 5-step surface ladder (`--mr-surface-sunken`, `--mr-bg`, `--mr-surface`, `--mr-surface-raised`, `--mr-surface-overlay`), state layers (`--mr-state-hover/pressed/selected/disabled-opacity`), semantic on-colors (`--mr-on-*`), chart series (`--mr-chart-1..6`), and z-index/motion tokens (`--mr-z-*`, `--mr-dur-*`, `--mr-ease-*`).
3. **Proportional 3-Level Scale (`--density-scale`)**:
   - `standard`: `1` / line-height `1.5` (Material M3 `density: 0`)
   - `comfy`: `0.85` / line-height `1.4` (Material M3 `density: -1`)
   - `compact`: `0.70` / line-height `1.35` (Material M3 `density: -2`)
   - Typography, line-height, spacing, controls, `--mr-field-min-width`, icons, avatars, and radii scale proportionally together. Never use global `transform: scale()` or nest multipliers. Keep `--mr-minimum-target: 24px`.
4. **Command Center Shell**:
   - `tall` (`~88px` with optional scroll-shrink) vs `short` (`~54px`) header with `overflow-x: clip`.
   - Independent collapsible left sidebar (`236px` / `64px` fixed rail widths).
   - Avatar-only account trigger in header; centered `© 2026 MovieRecord` footer.
5. **Hybrid Local Typography**:
   - `'Allerta Stencil'` (local `AllertaStencil-Regular.woff2`) for display/hero headings and command kicker.
   - `'Cascadia Code'` (local `CascadiaCode.ttf`) for nav, metrics (`tabular-nums`), badges, table headers, paths, IDs. Disable ligatures (`font-variant-ligatures: none; font-feature-settings: 'liga' 0, 'calt' 0;`) on literal paths, hashes, regexes, and IDs.
   - `system-ui` sans-serif for forms and prose (cap long prose at `68ch`).
6. **Live-SVG-Hydrated 20-Effect Starfield Glitch Logo**:
   - Never hardcode stale SVG paths. Render `<img>` fallback immediately, fetch `movierecord.svg` once via singleton cache, sanitize with `DOMParser`, rewrite every `id`/`url(#...)`/`href`/`xlink:href`, auto-discover ribbon/wordmark/sparkle targets via `getBBox()`, and run all 20 effects across dark & light `--mr-glitch-*` tokens.
   - Pause ambient auto-cycling when tab is hidden or `prefers-reduced-motion: reduce`; keep manual clicks active.
7. **Angular 22 + Material M3 + CDK Discipline**:
   - Map `--mat-sys-*` tokens to `--mr-*` in `apps/web/src/styles.scss` and style CDK overlays consistently.
   - Use external `.ts`, `.html`, `.scss` files, standalone components, zoneless CD, `inject()`, `input()`/`output()`, signals/computed, built-in control flow (`@if`/`@for`/`@switch` with `track`), and typed reactive forms.
8. **Pragmatic Verification Checklist**:
   - Check `dark`, `light`, and `system` legibility; pair status colors with icons and localized labels (`en`/`es`/`ca`, `+30%` text room).
   - Check `standard`, `comfy`, and `compact` for clipping, overlap, and form column reflow.
   - Check `tall` (with scroll-shrink) and `short` header, expanded/collapsed sidebar, keyboard focus/Escape/restore, and the 20-effect glitch playground at `http://localhost:4200/prototypes/panel.html`.
