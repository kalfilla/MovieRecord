---
name: movierecord-angular-manager
description: >-
  MovieRecord frontend implementation runbook for the Angular 22.3 + Material M3 + CDK Manager SPA.
  Activate when creating or modifying features, components, services, forms, routes, i18n strings,
  or styles under apps/web/src/manager/ or apps/web/src/styles.scss.
---

# MovieRecord Angular Manager Skill

Follow [apps/web/AGENTS.md](../../../apps/web/AGENTS.md), [docs/design-system.md](../../../docs/design-system.md), and the `movierecord-design-system` skill as canonical references.

## Architecture & Coding Rules

1. **Modular Layout (`apps/web/src/manager/`)**:
   - `core/`: `models/`, `api/` (`api-error.ts`, `manager-api.service.ts`), `auth/` (`auth-token.service.ts`, `auth.interceptor.ts`, `auth.service.ts`, `admin.guard.ts`), `preferences/` (`preferences.utils.ts`, `preferences.service.ts`), `i18n/` (`messages.ts`, `i18n.service.ts`), `navigation/`.
   - `layout/`: `shell/`, `header/`, `sidebar/`, `footer/`.
   - `shared/`: `brand-logo/`, `breadcrumbs/`, `data-grid/`, `dialog/`, `feedback/`, `icon/`, `page-heading/`, `routing/deep-link.ts`.
   - `features/`: lazy-loaded standalone routes (`login`, `home`, `profile` with Account/Avatar + Appearance tabs, `users` + `user-dialog`, `storage`).
2. **Angular 22 Idioms**:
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
   - Hydrate sanitized server preferences from `/api/v1/manager/me`.
   - On `update(patch)`, apply optimistically with monotonic `requestVersion`, and update `lastConfirmed` **only inside** `if (version === this.requestVersion)` so stale responses never corrupt rollback.
5. **Routing, Brand & Localization**:
   - Keep SPA routes aligned with `ManagerPage.java` (`/manager`, `/manager/profile`, `/manager/users`, `/manager/storage`); update `ManagerPage.java` before adding top-level routes.
   - Maintain complete `en`, `es`, and `ca` parity in `core/i18n/messages.ts` (design for `+30%` text expansion).
   - Use `<mr-brand-logo>` (live-SVG hydration of `/brand/movierecord.svg`) in header and login chrome, and keep `mr-icon` as a local SVG registry.
6. **Strict TV Target Isolation**:
   - Never modify `apps/web/src/main.ts`, `apps/web/src/app.html`, `apps/web/src/index.html`, `apps/web/tsconfig.tv.json`, or `projects.tv` in `apps/web/angular.json` when working on the Manager.

## Verification Steps

Run from `/workspaces/MovieRecord` after frontend changes:

1. `pnpm --filter movierecord-web run build` (must exit 0, zero warnings).
2. `pnpm --filter movierecord-web run build:tv` (must exit 0; confirms TV target stays isolated).
3. `pnpm exec prettier --check apps/web/src/styles.scss apps/web/src/manager/ apps/web/angular.json apps/web/package.json` (format with `--write` if needed).
4. Verify zero external font/CDN URLs (`fonts.googleapis`, `fonts.gstatic`, `Material+Icons`, `unpkg`, `jsdelivr`) were added under `apps/web/src/`.
5. Explicitly report if live browser/Keycloak/visual matrix checks were not run in the session.
