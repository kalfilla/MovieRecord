---
title: Storage UX/UI Specification
area: storage
status: proposed
tags:
  - movierecord
  - storage
  - ux
  - jobs
  - scheduler
---

# Storage UX/UI — Hub V5.1 & Detached Guided Wizard

> [!NOTE]
> **Status:** `Proposed` (Prototype Studio **V5.1**) — interactively prototyped in `prototypes/storage.html` and `prototypes/jobs.html`. No production filesystem operations execute from the UI; all actions operate on synthetic data or browser-only runtime fixtures (`tests/mockdata-filesystem.json` loaded strictly in browser memory).

## 1. Domain Relationships

```mermaid
flowchart LR
  Users["Users (Administration · admin only)"] --> Profiles["Viewer Profiles (Profile)"]
  Profiles -. "access grants" .-> Libraries["Libraries (Private / Per-profile / Public)"]
  Storage["Storage (Units → Scan → Explorer)"] --> Libraries
  Libraries --> Collections["Collections (5 system + user sagas · NO access grants)"]
  Profiles --> Collections
```

- **Collections** (`films`, `series`, `anime`, `documentaries`, `games`, plus user-created sagas) group media and **never** grant access.
- **Libraries** are curated publishable views with immutable revisions and per-profile grants (separate from search scope `NONE` / `ASSIGNED` / `GLOBAL`).
- **Administration** (`users.html`) is visible **only** to `admin` users (`UI visibility ≠ authorization`; the backend always enforces access).

## 2. Guided 5-Step Storage Pipeline

```mermaid
flowchart TD
  S1["1. Units / Drives<br/>(Local, USB, UNC/SMB · RO vs Write grant)"] --> S2["2. Scan & Visual CRON Scheduler<br/>(Full / Partial / New-only / Subpath · ffprobe / mediainfo · Audio)"]
  S2 --> J_SCAN["Job: STORAGE_SCAN<br/>(Parallel progress bars per unit)"]
  S2 --> S3["3. Explorer<br/>(DataGrid 10/25/50/100 · Inline TreeSize · Baobab)"]
  S3 --> S4["4. Normalization & Duplicates<br/>(Rules, Collisions, Untrusted AI, Quarantine)"]
  S4 --> S5["5. Reviewable Plan (Before → After)<br/>+ Storage-filtered Jobs view"]
  S5 --> J_NORM["Job: STORAGE_NORMALIZE<br/>(Staging → Verify → Journal · Never auto-delete)"]
```

### Step 1: Units / Drives (`Unidades / Discos`)

- Register local, removable USB, and configured UNC/SMB roots with explicit access mode (`Read-only` default vs separate `Write grant`).
- Track quota, reserve margin, last seen timestamp, and media focus (`Video`, `Audio`, `Mixed`).
- Offline removable drives stay **offline**, never treated as deleted.

### Step 2: Scan & Visual CRON Scheduler (`Escaneo y Planificador`)

- Multi-select target units to allow parallel scanning across independent physical volumes.
- Scan scopes: `Full`, `Partial`, `New only`, and `Subpath`.
- Optional technical inspection toggles: **`ffprobe`** (container, streams, codecs, duration) and **`mediainfo`** (HDR, bitrates, audio channels).
- Media scope explicitly includes **`Audio`** (`FLAC`, `MP3`, `M4A`) alongside `Films`, `Series`, `Anime`, and `Documentaries`.
- **Visual CRON scheduler:** frequency selector (`Manual`, `Daily`, `Weekly`, `Monthly`), day-of-week pills, time picker, live human-readable summary, and generated CRON expression.

### Step 3: Explorer (`Explorador`)

- **Table view:** uses the reusable `MovieRecordDataGrid` (`10 / 25 / 50 / 100` pagination, column sorting, search, clickable rows opening the detail inspector drawer).
- **TreeSize view:** inline-expandable recursive tree (`▸`/`▾` nested expand/collapse) showing proportional usage bars, `%`, file count, and size.
- **Baobab Heatmap view:** proportional interactive tiles with drill-down.
- Runtime JSON loader uses a real `<button type="button">` triggering a hidden `<input type="file">` (matching button height/baseline).

### Step 4: Normalization & Duplicates (`Normalización y Duplicados`)

- Configurable layout (`Per work` vs `Flat`), Spanish release titles, pinned aliases (`One Piece`, `Kimetsu no Yaiba`), technical tag retention, audio folder template, sidecar handling, and exclusions.
- Exact (`SHA-256`) vs probable duplicates with `Keep both` / `Quarantine` (**never auto-delete**).
- Conflict & review queue surfacing collisions, orphan sidecars, OVAs/specials, and **`Untrusted AI`** suggestions.

### Step 5: Reviewable Plan & Storage-Filtered Jobs (`Plan y Trabajos`)

- `Before → After` diff table showing rule source and safety blocks before creating a durable job.
- Links directly to `jobs.html?type=storage&job=<id>`.

## 3. Typed Job Detail Matrix

| Job Type            | Key Detail Panel Elements                                                                                                                                      |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `STORAGE_SCAN`      | Overall progress bar + **per-unit parallel progress bars** (status, speed, items), `ffprobe`/`mediainfo`/audio flags, lease/fencing badge, live `.mr-mono` log |
| `STORAGE_NORMALIZE` | Staging → Verify → Journal progress summary, rollback safety indicator, zero auto-delete notice                                                                |
| `LIBRARY_PUBLISH`   | Atomic revision switch (`Rev #N → #N+1`), pinned inclusions/exclusions count                                                                                   |

## 4. Safety Invariants

- No shell commands or arbitrary filesystem paths executed from user input.
- Unknown destination quota blocks cross-volume moves.
- Cross-volume moves always follow `copy to staging → verify → confirm → journal`.
- AI suggestions remain **untrusted** and read-only.

---

## V6.4 Updates (Flat TreeTable, Quarantine Ladder & Useful Variants)

- **No `"Enfoque multimedia"` on Storage Units:** Storage manages origins/drives only. Clicking the entire unit card opens Explorer scoped to that unit.
- **Flat `TreeTable` aligned with `MovieRecordDataGrid`:** sticky sortable header, flat border-bottom rows, restored vertical tree guide line, Table → TreeTable path sync, and Windows natural dirs-first sorting (`MovieRecordSorter`).
- **Quarantine-first delete ladder:** automated pipelines remain strictly `"never auto-delete"`. Manual moves to Quarantine require 1-step confirmation; permanent unlink inside Quarantine requires triple verification (offline SVG CAPTCHA + exact phrase `AUTORIZO BORRADO DEFINITIVO` + arithmetic sum).
- **Useful Variants:** `4K HDR` + `1080p SDR` or distinct audio-language releases group as **Useful Variants** rather than duplicate conflicts.
