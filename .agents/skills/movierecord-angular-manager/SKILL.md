---
name: movierecord-angular-manager
description: >-
  MovieRecord frontend implementation runbook for the Angular 22 + PrimeNG v22 (Community) + Tailwind CSS v4 Manager SPA.
  Activate when creating or modifying features, components, services, forms, routes, i18n strings,
  or styles under apps/web/src/manager/ or apps/web/src/styles.scss.
---

# MovieRecord Angular Manager Skill

Follow [apps/web/AGENTS.md](../../../apps/web/AGENTS.md), [docs/design-system.md](../../../docs/design-system.md), and the `movierecord-design-system` skill as canonical references.

## Architecture & Coding Rules

1. **Modular Layout (`apps/web/src/manager/`)**:
   - `core/`: `models/`, `api/` (`api-error.ts`, `manager-api.service.ts`), `auth/` (`auth-token.service.ts`, `auth.interceptor.ts`, `auth.service.ts`, `admin.guard.ts`), `theme/` (`starfield.preset.ts`), `preferences/` (`preferences.utils.ts`, `preferences.service.ts`), `i18n/` (`messages.ts`, `i18n.service.ts`), `navigation/`.
   - `layout/`: `shell/`, `header/`, `sidebar/`, `footer/`.
   - `shared/`: `brand-logo/`, `breadcrumbs/`, `data-grid/`, `dialog/`, `feedback/`, `icon/`, `page-heading/`, `routing/deep-link.ts`.
   - `features/`: lazy-loaded standalone routes (`login`, `home`, `profile` with Account/Avatar + Appearance tabs, `users` + `user-dialog`, `storage`, `design-system` with Theme Studio guarded for `movierecord-user-admin` or `movierecord-dev`).
2. **Angular 22 Idioms & UI Stack**:
   - Use **PrimeNG v22 (Community License)** (`@primeuix/themes` Starfield preset mapping `--p-*` → `--mr-*`) + **Tailwind CSS v4** (`tailwindcss-primeui`) + `@angular/cdk` (PrimeNG peer dependency). Never install or mix `@angular/material`, `@openng/optimus-ui`, or Bootstrap in `apps/web`.
   - Always verify `peerDependencies` when upgrading to latest stable releases (e.g., Angular `22.3.x` requires TypeScript `6.0.x`, not `7.x`).
   - Standalone components, zoneless change detection, `inject()`, `input()`/`output()`, `signal()`/`computed()`, typed `ReactiveFormsModule`, `mr-` selectors, strict TypeScript 6 (`unknown` over `any`), `strictTemplates`.
   - Always use external `.ts`, `.html`, and `.scss` files (avoid inline templates/styles).
3. **Auth, Security & API Hygiene**:
   - Keep `AuthTokenService` separate from `AuthService` so `authInterceptor` avoids circular DI.
   - Attach Bearer tokens only when `req.url === '/api/v1/manager' || req.url.startsWith('/api/v1/manager/')`, excluding `/api/v1/manager/config`.
   - Validate post-login return URLs with `safeReturnUrl()`.
   - Guard async `refreshProfile()` and avatar blob fetches with a monotonic version counter, catch avatar image errors (falling back to initials without blocking login), and revoke replaced `objectURL`s.
   - Match HTTP client return types to backend endpoints (`Promise<void>` for empty `POST`/`PUT`/`DELETE` responses) and parse RFC 9457 `ProblemDetail` via `parseApiError`.
   - Never use `innerHTML` on untrusted data, `bypassSecurityTrust*`, or external CDN/font URLs.
4. **Cross-Browser Preferences Sync (`PreferencesService`)**:
   - Storage key `mr.ui.preferences`; apply DOM dataset (`data-theme`, `data-density`, `data-header-size`, `lang`) synchronously on boot to prevent flash.
   - Support all **9 Starfield themes + `system`** (`dark`, `dark-gray`, `light`, `light-gray`, `light-atelier`, `office-daylight`, `nordic-paper`, `swiss-grid`, `slate-dusk`, `system`) and **density v3** (`compact`, `standard`, `spacious` with tolerant `comfy → compact` read migration).
   - Hydrate sanitized server preferences from `/api/v1/manager/me`.
   - On `update(patch)`, apply optimistically with monotonic `requestVersion`, and update `lastConfirmed` **only inside** `if (version === this.requestVersion)` so stale responses never corrupt rollback.
5. **Routing, Brand & Localization**:
   - Keep SPA routes aligned with `ManagerPage.java` (`/manager`, `/manager/profile`, `/manager/users`, `/manager/storage`, `/manager/design-system`); update `ManagerPage.java` before adding top-level routes.
   - Maintain complete `en`, `es`, and `ca` parity in `core/i18n/messages.ts` (design for `+30%` text expansion).
   - Use `<mr-brand-logo>` (live-SVG hydration of `/brand/movierecord.svg`) in header and login chrome, and keep `mr-icon` as a local SVG registry.
   - Zero legacy backward-compatibility shims in `apps/web/src/manager/` (no `comfy` aliases, no old `manager-*` `localStorage` fallbacks; replace cleanly in place — while keeping `prototypes/` untouched until the user explicitly retires it).
   - Keep global styles in plain `apps/web/src/styles.css` (not `.scss`) for Tailwind CSS v4, and load `MR_PRIMEUI_LICENSE` at runtime from `/api/v1/manager/config` in `main.ts` before `bootstrapApplication`.

## Verification Steps

Run from `/workspaces/MovieRecord` after frontend changes:

1. `pnpm --dir apps/web run build` (must exit 0, zero warnings).
2. `pnpm --dir apps/web exec playwright test` (Chromium E2E; writes HTML report & screenshots into git-ignored `evidences/`).
3. Verify zero external font/CDN URLs (`fonts.googleapis`, `fonts.gstatic`, `Material+Icons`, `unpkg`, `jsdelivr`) were added under `apps/web/src/`.
5. Explicitly report if live browser/Keycloak/visual matrix checks were not run in the session.
