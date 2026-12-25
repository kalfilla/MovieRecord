---
name: movierecord-media-safety
description: >-
  MovieRecord domain safety and correctness rules for storage discovery, scanning, normalization
  plans, duplicate detection, file moves, curated libraries, durable jobs, and optional AI
  providers. Activate when designing, implementing, or reviewing media pipeline features.
---

# MovieRecord Media Safety Skill

Follow [docs/product.md](../../../docs/product.md), [docs/architecture.md](../../../docs/architecture.md), and [AGENTS.md](../../../AGENTS.md) as canonical references.

## Hard Safety Boundaries

1. **Synthetic Fixtures Only**:
   - Automated tests must use isolated synthetic fixtures only. Never mount, enumerate, modify, or test against personal media collections.
   - `tests/mockdata-filesystem.json` is Git-ignored and dev-only: read it strictly as text data, never resolve its Windows drive letters or UNC paths on disk, never log its contents, and never point automated tests at it.
2. **Discovery & Source Registration**:
   - Scan local, removable, and configured UNC sources independently; surface partial results, timeouts, cancellation, and per-source errors.
   - Detect aliases and overlapping roots. Treat offline sources as unavailable, **never** as deleted.
   - Validate reachability and writable quota; unknown destination quota blocks cross-volume moves.
   - Preview creation of `Películas`, `Series`, and `Anime` on a selected root under a separate explicit write grant. Never format disks.
3. **Normalization Plans & File Operations**:
   - Preserve original filenames, technical tags, provenance, and sidecar associations searchable offline.
   - Distinguish local sequence gaps from confirmed missing episodes; keep specials, OVAs, extras, and uncertain matches reviewable.
   - Separate exact byte duplicates from probable matches (title, edition, duration, tracks); keep useful variants visible.
   - Prefer Spanish release titles with pinned aliases (preserve `One Piece` and `Kimetsu no Yaiba`). Compare flat and per-work layouts in preview.
   - Block collisions, ambiguous sidecars, reserved OS names, path traversal (`..`), and symlink/junction escapes.
   - Cross-volume moves must: copy to staging -> verify -> confirm -> journal recovery. **Never auto-delete.** Require explicit operator approval before queuing write jobs.
   - Treat sidecar text as untrusted data, redact secrets before indexing, and never execute sidecars.
4. **Durable Jobs, Libraries & Untrusted AI**:
   - Keep reads synchronous; enqueue expensive operations as durable PostgreSQL jobs with unique idempotency keys, atomic leases, heartbeats, fencing tokens, checkpoints, and per-volume concurrency budgets.
   - Run long I/O strictly outside database transactions.
   - Library publication applies pinned inclusions then exclusions and switches the active revision atomically; enforce current profile grants across counts, suggestions, artwork, details, downloads, and playback.
   - **Collections vs Libraries (V6.5 single-boundary access):** **Libraries** (admin-only, pure catalog partitions) contain **no ACLs** and no `mediaTypes` filter; Modal edits metadata only, Detail curates storage via `MovieRecordSelectableExplorer`. **Collections** are the **single access, publishing, and curation boundary** (`Grupos` and `Usuarios` with `RO`/`RW`); personal non-admin Collections only pick from already-visible Collections. **Viewer Profiles** enforce a restrictive `Perfil ∩ Usuario` ceiling.
   - **`STORAGE_MOVE` safety invariants:** Read-only (`RO`) source units block `Mover` and offer only `Copiar`; unknown destination quota blocks cross-volume moves; `Agent A → Agent B` requires verified network reachability with an ephemeral transfer token; source files move to `.mr-quarantine/` by default, with an optional reinforced-confirmation checkbox for post-`SHA-256` automatic removal.
   - **Local Discovery Client & manual delete unlock:** Local host agents are outbound-only HTTPS job-runners (token in `.ini` + optional tiny local welcome page, `allow_mutations = false` by default, local root allowlist, HTTP lease/fencing). Keep `"never auto-delete"` invariant for automation; manual deletion moves to Quarantine first (1-step verification) and permanent unlink inside Quarantine requires double/triple verification + explicit write grant + audited job.
   - **Shared Playlists & Library grant intersection:** Shared/Public Collections and Playlists always intersect with the viewer's granted Libraries; Shared Playlist watched state is scoped to `(playlist_id, media_item_id)` with a clear badge on item detail views and unified watch-history reporting.
   - **Catalog hub flow (Storage):** `1. Units/Drives` (read-only vs explicit write grant) → `2. Scan & Visual CRON Scheduler` (full/partial/new-only/subpath, optional `ffprobe`/`mediainfo`, audio support) → `3. Explorer` (paginated DataGrid, inline-expandable TreeSize tree, Baobab) → `4. Normalization & Duplicates` (collisions, `Untrusted AI`) → `5. Reviewable Plan & Storage-filtered Jobs` (per-unit parallel progress bars). Never auto-delete or execute filesystem moves directly from the UI. In prototypes, load `tests/mockdata-filesystem.json` strictly in browser runtime with synthetic fallback.
   - Evaluate deterministic rules before AI. Optional AI (local Ollama/Spring AI only; LiteLLM and Kubernetes excluded) is untrusted, has no write access, and requires explicit approval before introducing external paid services or transmitting private data.

## Verification Steps

1. Run `node --test examples/*.test.mjs` (verifies synthetic library, runtime/layout, and TV invariants).
2. Add/run unit and integration tests using temporary synthetic directories only (covering traversal, collision, reserved name, junction escape, quota unknown, offline mount, and partial-failure paths).
3. Separate verified synthetic checks from untested real-hardware/UNC/large-media checks in your report.
