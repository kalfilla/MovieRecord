---
title: Evidence Report (V0 → V5)
area: quality
status: active
tags:
  - movierecord
  - evidence
  - verification
  - testing
---

# MovieRecord — Living Evidence Report

This report records concrete verification evidence for every phase/vertical executed against synthetic fixtures (`tests/mockdata-filesystem.json`), real backend tests, and Angular builds.

---

## Phase A / Vertical 0 — Foundation, TV Removal, PrimeNG v22 + Tailwind CSS v4 & `MR_PRIMEUI_LICENSE`

### Scope

- **TV Removal:** Removed `apps/backend/.../tv`, `apps/web` `tv` build target (`main.ts`, `app.html`, `index.html`, `tsconfig.tv.json`, `qrcode`), and `prototypes/remote/`. Added forward-only Flyway migration `V4__remove_tv_tables.sql` (`DROP TABLE IF EXISTS televisions;`).
- **Backend Upgrades:** Spring Boot `4.2.1`, Spring Modulith `2.2.0`, Springdoc OpenAPI `3.3.0` (Java `25`).
- **User Preferences (No Hardcoded Enums):** Safe lowercase identifier validation (`^[a-z0-9][a-z0-9_-]{0,63}$`) with tolerant `comfy → compact` migration.
- **Role `movierecord-dev`:** Added `ManagerIdentity.isDev(JWTClaimsSet)`, `ProfileResponse.dev`, `/manager/design-system` SPA route, and `scripts/provision-manager-dev.py` provisioning.
- **PrimeUI License Runtime Bootstrap:** Added `MR_PRIMEUI_LICENSE` env var → `ManagerProperties.primeUiLicense` → `GET /api/v1/manager/config` → `apps/web/src/manager/main.ts` → `providePrimeNG({ license })` (zero secrets in Git).
- **Frontend Ground-Up Rebuild:** Angular `22.3.4`, PrimeNG `22.1.6` (Community), `@primeuix/themes` `3.1.1`, `primeicons` `8.1.0`, Tailwind CSS `4.3.5`, `tailwindcss-primeui` `0.6.1`, `oidc-client-ts` `3.5.0`, TypeScript `6.0.3`. Removed `@angular/material` and legacy `.scss` files; switched global styles to plain `src/styles.css`.
- **Design System Vertical:** Lazy `/manager/design-system` (`admin || dev`) with all 9 Starfield themes + `system`, density v3, 20-effect live-SVG Glitch Logo, and PrimeNG previews linking to `https://primeng.org/...`.

### Automated Verification

| Check                                              | Command                                                                      | Result                                                          |
| :------------------------------------------------- | :--------------------------------------------------------------------------- | :-------------------------------------------------------------- |
| Backend unit + MockMvc + Modulith tests            | `mvn -f apps/backend/pom.xml test -q`                                        | **PASS** (exit 0)                                               |
| Manager SPA build (0 errors, 0 warnings)           | `pnpm --dir apps/web run build`                                              | **PASS** (exit 0)                                               |
| Workspace example tests                            | `node --test examples/*.test.mjs`                                            | **PASS** (9/9; `examples/tv.test.mjs` removed with TV)          |
| Zero `@angular/material` & external CDNs           | `grep` under `apps/web/src/`                                                 | **PASS**                                                        |
| Keycloak dev role provisioning                     | `python3 scripts/provision-manager-dev.py`                                   | **PASS** (`movierecord-dev` granted to dev `admin`)             |
| Live backend boot + Flyway `V3` → `V4`             | `mvn -f apps/backend/pom.xml spring-boot:run -Dspring-boot.run.profiles=dev` | **PASS** (started in `2.594s`; `V4 - remove tv tables` applied) |
| Live `/actuator/health` & `/api/v1/manager/config` | `curl` (key value redacted)                                                  | **PASS** (`200`; `primeUiLicense: True` loaded from `.env`)     |

### Live Browser Screenshots & Interactive Matrix (Blocked in Container)

- **Browser subagent blocker:** `Could not find DevToolsActivePort for chrome at /home/vscode/.config/google-chrome/DevToolsActivePort (ENOENT)`. No screenshots could be captured in this session.
- **Next step:** Open `http://localhost:4200/manager/` directly in your host browser (where NGINX runs on port `4200`) to confirm `"Invalid PrimeUI License"` is gone, test the 9 themes + `system` / 3 densities / `p-select` dropdowns / `/manager/design-system`, or enable Chrome remote debugging (`chrome://inspect/#remote-debugging`) so the browser subagent can capture screenshots automatically.
