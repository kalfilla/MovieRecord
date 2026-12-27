---
title: Product Specification & Domain Boundaries
area: product
status: active
tags:
  - movierecord
  - product
  - functional
  - boundaries
---

# MovieRecord — Functional Specification & Domain Boundaries

> **Delivery focus:** **Manager SPA** (including the online viewer) + **Local Discovery Agent**. The legacy TV prototype has been removed (`V4__remove_tv_tables.sql`).

## Clear Domain Boundaries

Every capability in MovieRecord owns a single responsibility and never duplicates another domain's rules:

| Domain                            | Owns                                                                                                                                                                                                                                                    | Does NOT own                                                   | Primary Screen(s)                                 |
| :-------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------------- | :------------------------------------------------ |
| **Identity & Preferences**        | Keycloak OIDC/PKCE auth (`movierecord-user-admin`, `movierecord-dev`), user CRUD, avatars, UI preferences JSONB (safe identifiers, tolerant `comfy → compact` migration).                                                                               | Media ACLs, storage roots.                                     | `login`, `profile`, `users`                       |
| **Design System**                 | Starfield tokens (`--mr-*`), 9 themes + `system`, density v3 (`compact`/`standard`/`spacious`), 20-effect live-SVG Glitch Logo, PrimeNG v22 Starfield previews linking to `primeng.org`.                                                                | Duplicated PrimeNG API docs, business logic.                   | `/manager/design-system` (`admin` / `dev`)        |
| **Storage & Agents**              | Physical roots/units, offline-safe mounts, quota reporting, TreeSize/Baobab explorer, `STORAGE_MOVE` 4-step safety flow, outbound-only **Local Discovery Agent** pairing (`allow_mutations = false` default).                                           | Catalog curation, ACLs, automatic deletion.                    | `storage`, `apps/agent` (Javalin + Swing/FlatLaf) |
| **Durable Jobs & Normalization**  | PostgreSQL atomic leases/fencing, WS + REST progress, `STORAGE_SCAN` / `STORAGE_NORMALIZE` / `SERIES_GAP_REPORT` / `LOG_PURGE`, before→after diffs, Quarantine-first ladder.                                                                            | Auto-delete, trusting AI output without review.                | `jobs`, `jobs-detail`                             |
| **Masters & Dynamic Libraries**   | Root masters (`Tipos de contenido`, `Consolas/Plataformas`, `Extensiones sidecar`), Windows natural dirs-first sorting (ICU collation), dynamic **Libraries** (`catalogProfile`) + PR-style ingestion queue.                                            | User/group ACLs (Libraries are pure admin catalog partitions). | `masters`, `libraries`                            |
| **Collections & Viewer Profiles** | **Single-boundary ACLs** on 3-tier **Collections** (`Mine`/`Shared` RO\|RW/`Public`), hierarchical catalog explorer (no drive letters), immutable `Rev #N`, **Viewer Profiles** (`Perfil ∩ Usuario` ceiling, 4-digit PIN, Favorites, Shared Playlists). | Physical file paths or mutations.                              | `collections`, `viewer-profiles`                  |
| **Online Viewer & Stack Health**  | Inside Manager SPA: HTML5/MIT video player (Range/seek streaming), opt-in isolated **Nostalgist** retro-game sandbox (V5), Grafana-style `TimeRangePicker` Stack Health (in-memory ring buffer + Prometheus SPI).                                       | Commercial JW Player, host Docker socket exposure.             | `viewer`, `viewer-detail`, `system-health`        |

## Safety Invariants

1. **Offline ≠ deleted:** Unreachable mounts remain searchable from last snapshot.
2. **Never auto-delete:** Automated jobs only move files to staging/quarantine; permanent unlink requires explicit triple verification and write grant.
3. **Single-boundary ACLs:** Libraries have **no** ACLs; all visibility grants target Collections, and Viewer Profiles strictly intersect `Perfil ∩ Usuario`.
4. **Untrusted data everywhere:** Filesystem names, sidecars, metadata, and optional local AI output are always treated as untrusted data.
