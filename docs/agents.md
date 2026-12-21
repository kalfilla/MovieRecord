---
title: Multi-Agent Harness & Workflow
area: governance
status: active
tags:
  - movierecord
  - agents
  - workflow
  - antigravity
---

# Multi-agent harness and workflow

> [!NOTE]
> **Generic harness:** Specialist definitions live in `.agents/plugins/movierecord/agents/` as portable Markdown with YAML frontmatter (automatically discovered by Antigravity). `reviewer` is restricted to read-only tools (`read_file`, `search_web`).

MovieRecord uses a tool-agnostic Markdown agent harness packaged as an Antigravity-compatible workspace plugin under `.agents/plugins/movierecord/`. The root [AGENTS.md](../AGENTS.md) is the authoritative working agreement; this guide covers roles, orchestration, ownership, and governance.

## Plugin layout

```text
.agents/plugins/movierecord/
├── plugin.json
└── agents/
    ├── analyst.md
    ├── architect.md
    ├── backend.md
    ├── devops.md
    ├── frontend.md
    └── reviewer.md   # read-only tools only
```

Validate the harness structure, frontmatter, workspace skills, required `AGENTS.md` files, and consolidated `docs/` set offline with:

```bash
python3 scripts/check-agents.py
```

## Workspace skills

MovieRecord ships progressive-disclosure runbooks under `.agents/skills/<name>/SKILL.md` (automatically discovered by Antigravity and validated by `scripts/check-agents.py`):

### Project & domain skills

| Skill name                     | Activates when                                                                                     |
| ------------------------------ | -------------------------------------------------------------------------------------------------- |
| `movierecord-design-system`    | Creating, modifying, or reviewing UI tokens, Material M3 overrides, 20-effect logo, or prototypes  |
| `movierecord-spring-modulith`  | Adding/editing Java modules, Jackson 3 code, JDBC/JSONB queries, Flyway migrations, or API tests   |
| `movierecord-angular-manager`  | Building Angular 22 Manager features, `PreferencesService`, auth/interceptor, or i18n (`en/es/ca`) |
| `movierecord-media-safety`     | Implementing discovery, normalization, duplicates, file moves, libraries, durable jobs, or AI      |
| `movierecord-quality-gate`     | Running final verification, formatting, `reviewer` handoff, and doc updates before delivery        |
| `movierecord-devcontainer-ops` | Updating `.devcontainer/`, Compose, NGINX hot reload, Keycloak provisioning, or CA trust scripts   |
| `movierecord-prototype-studio` | Creating or updating interactive prototypes under `prototypes/` and `scripts/serve-prototypes.mjs` |

### Stack-adapted development skills

| Skill name               | Activates when                                                                                |
| ------------------------ | --------------------------------------------------------------------------------------------- |
| `systematic-debugging`   | Investigating bugs, build/test failures, or regressions across backend, frontend, or NGINX    |
| `tdd-and-testing`        | Writing tests, practicing TDD, or adding regression coverage (JUnit 5, MockMvc, `node:test`)  |
| `security-code-review`   | Running defensive security, privacy, and OWASP reviews adapted to MovieRecord                 |
| `postgresql-jdbc-flyway` | Designing PostgreSQL 17 schemas, forward-only Flyway SQL, JSONB, pagination, or durable jobs  |
| `keycloak-oidc-security` | Updating Keycloak 26.4.7 realm/provisioning, `RS256` JWT validation, or `oidc-client-ts` flow |
| `openapi-contract-sync`  | Syncing Springdoc OpenAPI 3.2 DTOs/`ProblemDetail` responses with Angular TypeScript clients  |

## Roles and dispatch

| Agent name  | Responsibilities                                                             | Edit intent                                        |
| ----------- | ---------------------------------------------------------------------------- | -------------------------------------------------- |
| `architect` | Architecture, Spring Modulith boundaries, technology & AI strategy           | Architecture docs when assigned                    |
| `analyst`   | Product flows, requirements, acceptance criteria, and general documentation  | Assigned product/general docs                      |
| `frontend`  | UI/UX, Design System, prototypes, Angular 22 + Material M3 + CDK, a11y, i18n | Assigned `prototypes/`, `apps/web/`, design system |
| `backend`   | Java, Spring Modulith, APIs, SQL/Flyway, and assigned TV work                | Explicitly assigned backend/TV paths               |
| `devops`    | Infrastructure, Dev Container, Compose, NGINX, CI, builds, and standards     | Assigned tooling and infrastructure                |
| `reviewer`  | Independent review, security, privacy, and quality assessment                | Strictly read-only                                 |

The primary session orchestrates work, settles contracts, integrates diffs, and communicates with the human product owner. Specialist agents do not spawn other agents recursively.

## Workflow by complexity

- **Local, low-risk change:** Primary session executes and verifies directly.
- **Bounded feature:** Consult `analyst` if requirements are unclear, delegate to the owning specialist, and run `reviewer` proportional to risk (`architect` if boundaries/contracts change).
- **Cross-domain or high-risk change:** `architect` and `analyst` define contracts and failure modes first; settle shared API/schema ownership; implement in coordinated waves with disjoint file ownership; run integrated `reviewer` assessment and combined verification.
- **Audit:** Start read-only (`reviewer`, `architect`, or `devops`), report evidence and proposals, and ask before editing if review-only was requested.

## Ownership and Git safety

1. Inspect `git status --short` before editing and preserve all existing user changes.
2. The primary session owns shared files (`AGENTS.md`, root config, `docs/decisions.md`, `docs/backlog.md`, lockfiles, and shared contracts/migrations) unless it assigns one exclusive writer.
3. For parallel work, assign disjoint paths or explicitly coordinate separate Git worktrees. Never assume agent invocation isolates the checkout.
4. Never run `git reset`, `git stash`, `git clean`, or force-push without explicit approval.
5. Collect diffs, check overlap and Spring Modulith boundaries, run combined validation, and report actual outcomes—separating passed, failed, blocked, not run, and proposed checks.

## Architecture and AI governance

- Evaluate deterministic solutions before AI. Compare alternatives, licensing, privacy, cost, latency, failure modes, and rollback.
- AI outputs are untrusted data; keep privileges, tool use, and file writes outside model output. No external paid AI or private data transfer without explicit approval.
- Record consequential decisions in [decisions.md](decisions.md) with explicit status (`Approved`, `Implemented`, `Proposed`, `Deferred`).

## Closing report checklist

Report: objective, agents actually invoked (or sequential execution if delegation unavailable), changed files, architectural decisions/status, checks run with real outcomes, residual risks/limitations, pending approvals, and next steps.
