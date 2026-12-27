---
title: MovieRecord Documentation
area: overview
status: active
tags:
  - movierecord
  - index
  - dashboard
---

# MovieRecord documentation

MovieRecord discovers and catalogs media across configured storage, helps an operator review and normalize files, and publishes curated collections to viewers. Delivery covers the **Manager SPA (including Online Viewer) + Local Discovery Agent**.

## Documentation map

```mermaid
flowchart TD
  subgraph Product["Product & Delivery"]
    P["product.md\nManager · Libraries · TV"]
    DS["design-system.md\nStarfield UI · Tokens · Scale"]
    B["backlog.md\nAcceptance tasks"]
    P --> DS --> B
  end

  subgraph Tech["Architecture & Engineering"]
    A["architecture.md\nDomain · Runtime · Deploy"]
    E["engineering.md\nSpring Modulith · Style"]
    A --> E
  end

  subgraph Gov["Governance & Operations"]
    D["decisions.md\nDesign record & register"]
    W["devcontainers.md\nLocal stack & trust"]
    G["agents.md\nMulti-agent harness"]
  end

  Product --> Tech
  Tech --> Gov
```

## Master documents

| Master document                   | Area           | What it covers                                                                                                                            |
| --------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| [Product](product.md)             | `product`      | Scope, delivery order, Manager workflows, libraries & profiles, and TV prototype overview.                                                |
| [Design System](design-system.md) | `design`       | Starfield × MovieRecord 14-section spec: 3-tier tokens, typography, proportional scale, 20-effect Glitch Logo, components, and domain UX. |
| [Architecture](architecture.md)   | `architecture` | System boundaries, domain & DB schema, runtime/jobs/paging/provider contracts, and self-hosted topology.                                  |
| [Deployment](deployment.md)       | `operations`   | Local all-in-one install, `deliver.sh` release bundles, free Docker hosting options, Keycloak prod realm, and DB backup/restore.          |
| [Engineering](engineering.md)     | `engineering`  | Style & formatters, Lombok, **Spring Modulith + 3-layer `internal/` architecture**, and planned modules.                                  |
| [Decisions](decisions.md)         | `governance`   | Unified design record, decision register, reconciled contradictions, and current implementation status.                                   |
| [Backlog](backlog.md)             | `delivery`     | Acceptance backlog separated by implemented vs. pending verification.                                                                     |
| [Dev Container](devcontainers.md) | `operations`   | Local workspace setup, PostgreSQL/Keycloak, CA/SSH trust, simulated storage, and checks.                                                  |
| [Agents](agents.md)               | `governance`   | Generic `.agents/` multi-agent harness, specialist roles, workflow, ownership, and governance.                                            |

> [!IMPORTANT]
> **Privacy, safety & status discipline:** Work only with synthetic fixtures in automated tests. Never mount, enumerate, commit, or expose personal collections, credentials, private paths, or provider payloads. `tests/mockdata-filesystem.json` is Git-ignored and read strictly as text data by the development mock provider. Always distinguish an approved decision, a proposal, a work in progress, and a verified capability. AI suggestions are untrusted and never perform file writes independently.

> [!TIP]
> **Quick local URLs & checks:** Manager `http://localhost:4200` · Prototypes `http://localhost:4200/prototypes/` (Studio: `http://localhost:4200/prototypes/panel.html`) · Swagger UI `http://localhost:4200/swagger-ui.html` · OpenAPI `http://localhost:4200/v3/api-docs` · Keycloak admin `http://localhost:9080/admin/`. Run `cd apps/backend && mvn -B test`, `cd apps/agent && mvn -B test package`, `bash scripts/java-format.sh check`, `python3 scripts/check-agents.py`, `python3 scripts/check-repo-hygiene.py`, `pnpm run format:check`, and `pnpm test`.

## Quick orientation

- **Language:** Repository code and Markdown use English. UI strings support `en`, `es`, and `ca`.
- **Single modular backend:** One Java 25 / Spring Boot 4.2 / Spring Modulith 2.2 application under `kalfilla.movierecord` with PostgreSQL and Flyway (`apps/backend/`).
- **Frontend:** Angular standalone workspace under `apps/web/` with pnpm.
- **Development proxy:** NGINX at `http://localhost:4200` (Angular on 4201, Spring Boot on 8080, Keycloak admin on 9080).
- **Working agreement:** Read root [AGENTS.md](../AGENTS.md) and the nested `AGENTS.md` for each area you edit.

## Diagrams and visual assets

Use Mermaid for diagrams that remain legible as text. Brand originals live in [brand/](../brand/) and versioned prototype captures live in `docs/assets/` (e.g., `docs/assets/manager-prototype.webp`).
