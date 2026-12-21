---
name: movierecord-design-system
description: >-
  MovieRecord Starfield Command Center Design System reference and checklist.
  Activate whenever creating, modifying, or auditing UI components, CSS/SCSS tokens,
  Angular Material M3 overrides, prototypes, themes (dark/light/system), proportional
  density scales (standard/comfy/compact), or header/sidebar/footer layouts.
---

# MovieRecord Design System Skill

Use [docs/design-system.md](../../../docs/design-system.md) as the canonical specification and [prototypes/tokens.css](../../../prototypes/tokens.css) as the live CSS token reference.

## Quick Invariants

1. **Tokens First**: Never hardcode hex colors, pixel paddings, or ad-hoc font sizes in feature components. Use `--mr-*` semantic tokens and `calc(... * var(--density-scale))`.
2. **Proportional 3-Level Scale (`--density-scale`)**:
   - `standard`: `--density-scale: 1; --mr-line-height: 1.5;` (Material M3 `density: 0`)
   - `comfy`: `--density-scale: 0.85; --mr-line-height: 1.4;` (Material M3 `density: -1`)
   - `compact`: `--density-scale: 0.70; --mr-line-height: 1.35;` (Material M3 `density: -2`)
   - Typography, line-height, spacing, control heights, `--mr-field-min-width`, icons, avatars, radii, and table/dialog paddings all scale in harmony.
   - Never apply global `transform: scale()`. Preserve accessible minimum targets (`--mr-minimum-target: 24px` floor, generous touch spacing on mobile).
3. **Command Center Shell**:
   - `data-header-size="tall"` (~88px Starfield command banner with optional scroll-shrink) vs `"short"` (~54px bar), both scaled proportionally.
   - Collapsible left sidebar state and rail widths (`236px`/`64px`) stay independent of `--density-scale` (inner item height/font/icons scale harmoniously).
   - Footer stays centered (`© 2026 MovieRecord`).
   - Account trigger shows avatar only (no visible account name next to the avatar).
4. **Hybrid Local Typography**:
   - Display/hero headings: `'Allerta Stencil'` (local `brand/fonts/AllertaStencil-Regular.woff2`).
   - Navigation, metrics, badges, table headers, paths, IDs: `'Cascadia Code'` (local `brand/fonts/CascadiaCode.ttf`). Disable ligatures (`font-variant-ligatures: none; font-feature-settings: 'liga' 0, 'calt' 0;`) on literal paths, hashes, regex, and IDs.
   - Forms and long prose: `system-ui` sans-serif stack.
5. **Color & WCAG 2.2 AA**:
   - Themes: `dark` (default), `light`, and `system`.
   - Keep muted text calibrated for >= 4.5:1 contrast (`#8faeb8` on dark surfaces; reserve Starfield `#4a7080` for decorative dividers only).
   - Never convey status by color alone; pair color with icon and localized text label (`en`/`es`/`ca`).
6. **Angular 22 + Material M3 + CDK Discipline** *(Phase 2)*:
   - Map `--mat-sys-*` tokens to `--mr-*` in one central stylesheet (`apps/web/src/styles.scss`).
   - Override CDK overlays (`mat-menu`, `mat-select`, `mat-dialog`, `mat-tooltip`) globally using the same `--density-scale` tokens.
   - Use external `.ts`, `.html`, `.scss` files (avoid inline templates/styles), standalone components, zoneless CD, `inject()`, `input()`/`output()`, signals/computed, and typed reactive forms.
7. **Verification Checklist before Handoff**:
   - Check `dark`, `light`, and `system` contrast (WCAG 2.2 AA: 4.5:1 text, 3:1 large text & UI).
   - Check `standard`, `comfy`, and `compact` for clipping, overlap, misaligned baselines, and form column reflow.
   - Check `tall` (with scroll-shrink) and `short` header + expanded/collapsed sidebar.
   - Check `en`, `es`, `ca` strings (especially longer Spanish/Catalan labels), keyboard traversal, visible focus rings, and focus restoration after modals.
