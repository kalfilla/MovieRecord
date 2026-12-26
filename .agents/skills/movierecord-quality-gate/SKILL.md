---
name: movierecord-quality-gate
description: >-
  MovieRecord integrated verification, formatting, independent review handoff, and documentation
  update checklist. Activate before declaring a feature complete, handing off to the reviewer
  subagent, or preparing a commit summary.
---

# MovieRecord Quality Gate Skill

Use this checklist before closing any non-trivial MovieRecord change. See [AGENTS.md](../../../AGENTS.md), [docs/engineering.md](../../../docs/engineering.md), and [docs/agents.md](../../../docs/agents.md).

## Area-to-Command Matrix

Run the checks matching every area you modified (and both toolchains for shared contracts):

| Changed area                                      | Required checks                                                                                                                                                                                               |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/backend/**`                                 | `bash scripts/java-format.sh check`, `mvn -f apps/backend/pom.xml test` (includes `ModulithArchitectureTest`), `mvn -f apps/backend/pom.xml package -DskipTests`                                              |
| `apps/web/**`                                     | `pnpm --dir apps/web run build`, `pnpm --dir apps/web exec playwright test` (Chromium E2E into git-ignored `evidences/`), Prettier on touched files                                                           |
| `prototypes/**`, `scripts/serve-prototypes.mjs`   | `node scripts/verify-prototypes.mjs` (syntax + local assets + HTTP `200` + real VM boot across all pages/tabs), Prettier on touched files, verify `Vista previa === Código` (`textContent`) on showroom edits |
| `.devcontainer/**`, `scripts/check-devcontainer*` | `python3 scripts/check-devcontainer-config.py`, `bash scripts/test-devcontainer-ca.sh` (when CA scripts change)                                                                                               |
| `.agents/**`, `docs/**`, `AGENTS.md`              | `python3 scripts/check-agents.py`, Prettier on touched Markdown files                                                                                                                                         |
| Shared / examples / domain logic                  | `node --test examples/*.test.mjs`                                                                                                                                                                             |

## Visual UI/UX Craft Gate (Blocking)

- Visual defects (misalignment, overlap, clipped text, broken light/dark contrast, hardcoded colors, inline `<style>` blocks, leftover `"PROTOTYPE"` / `"mock"` / simulator chrome on real screens, broken login/auth screens), broken click handlers, and empty renders are **P0/P1 blockers**.
- For `apps/web/**`: run Playwright Chromium E2E and visually inspect rendered screenshots (desktop & mobile, dark + light themes) stored in git-ignored `evidences/`.
- For `prototypes/**`: `node scripts/verify-prototypes.mjs` MUST pass across all pages and tabs (plus rendered-DOM assertions for dynamic views). Never claim visual correctness from syntax checks or builds alone.

## Formatting & Repo Hygiene

- Format **only** the files you created or edited (avoid noisy unrelated diffs, e.g., pre-existing Android XML files unless working on Android TV).
- Keep `/evolWars` and `/starfield` ignored in `.gitignore` and `.prettierignore`.
- In Markdown tables, never write raw unescaped `||` inside a table cell (Prettier splits it into extra columns).
- Inspect `git status --short` before handoff to ensure no secrets, private paths, generated reports, or local media fixtures are present.
- **Verify external dependency compatibility with official docs** before claiming a library (e.g., Spring Boot Admin `4.2.0` on Spring Boot `4.2.x`) is incompatible or missing.

## Independent Review & Documentation Sync

1. For cross-domain, security-sensitive, or multi-file changes, invoke the strictly read-only `reviewer` subagent on the integrated diff before final sign-off.
2. Fix any High or Medium findings and re-run the affected verification commands.
3. Update owning documentation without losing history:
   - [docs/decisions.md](../../../docs/decisions.md) (explicit status: `Approved`, `Implemented`, `Proposed`, `Deferred`)
   - [docs/backlog.md](../../../docs/backlog.md) (separate implemented items from pending runtime checks)
   - [docs/evidence-report.md](../../../docs/evidence-report.md) and the git-ignored navigable `evidences/index.html` dashboard with iteration test outcomes and screenshots before closing each vertical.
   - Owning reference doc (`architecture.md`, `design-system.md`, `product.md`, `devcontainers.md`, or `agents.md`).
4. Never commit, push, reset, stash, clean, or file issues without explicit user approval.

## Closing Report Contract

Report strictly:

- Summary of changes and agents actually invoked (never pretend a subagent ran).
- Files created, modified, and deleted.
- Commands run grouped clearly into **passed**, **failed**, **blocked**, and **not run** (never claim a format check or build proves live runtime/browser/DB behavior).
- Residual risks, unverified runtime checks, and recommended next step.
