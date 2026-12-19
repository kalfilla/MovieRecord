# Manager

The Manager is the operator entry point for files, catalog, libraries, and account administration. The following workflows describe the approved product direction and its proposed execution design. See the [acceptance backlog](../backlog.md) for what still needs to be delivered or verified.

## Discover and register sources

1. Choose which discovery mode to run. Local sources, removable sources, and configured UNC locations can be scanned independently. The operator selects an available source and explicitly registers a root.
2. Show per-source progress and partial results, including errors, timeouts, and cancellation. Detect aliases and overlapping roots. Retain the last catalog information when a source goes offline.
3. Validate reachability, available space, and capabilities. An unknown destination quota blocks moves across volumes until capacity is known. Offer configuration help for a storage provider when its behavior has been verified.
4. Offer a preview of the Películas, Series, and Anime folder template on the selected root. Creating those folders requires an explicit write grant. The workflow never formats a disk.

The approved development design adds an explicitly enabled, read-only simulated storage provider. It reads a local JSON list of full Windows or UNC file paths and constructs a virtual hierarchy in memory. Treat each path solely as data: do not resolve, open, enumerate or modify its target. Model a logical source separately from the path relative to it, and keep physical paths and credentials in the backend. Do not invent file sizes, timestamps or media metadata. When the fixture is absent or invalid, report the simulated source as unavailable without preventing the rest of the Manager from starting.

The operator can provide a private local mock for development; it is ignored by Git and must not enter logs, examples or automated tests. Automated tests use synthetic roots and media metadata only. The simulated provider does not establish that real network shares or mounted disks are available. Runtime implementation and verification are pending.

```mermaid
flowchart TD
  Mode[Choose discovery mode] --> Local[Local volumes]
  Mode --> Removable[Removable volumes]
  Mode --> Network[Configured network sources or manual UNC]
  Local --> Results[Report progress and source status]
  Removable --> Results
  Network --> Results
  Results --> Selection[Select root and scan scope]
  Selection --> Validation[Check reachability, overlaps and permissions]
  Validation --> Register[Register root]
```

## Scan and review the catalog

Group discoveries into catalog records and retain original file names, technical tags, provenance, and sidecar associations. Keep indexed metadata available when a root is offline. Treat sidecar text as untrusted data and redact secrets before indexing. Original file names and metadata remain available after normalization.

For episodic media, keep local sequence gaps separate from confirmed missing episodes. Account for specials, OVAs, extras, and alternate provider numbering. Uncertain matches remain visible for review.

## Review duplicates and variants

Group exact byte matches separately from probable matches based on title, edition, duration, or media characteristics. In the review, show originating paths within their registered roots, technical quality, and available audio and subtitle languages. Two files for the same work may be useful variants, such as a higher resolution copy and a copy with a preferred audio track. Keep recommendations reviewable and route any planned file change through the same preview and approval flow.

## Normalize and apply changes

Offer a preview that compares current and proposed names, placement, and related files. Support both flat layouts and directories per work. Prefer Spanish release titles when appropriate, with pinned aliases for titles that should stay as the operator selected.

The inception flow below combines technical extraction, optional identification, approved rules, and a naming template. The same preview and approval flow works with deterministic suggestions. Optional inference suggests changes and has no write access. Executable actions and approval are separate from predicates. The choice and performance of a trusted predicate implementation remain subject to validation.

```mermaid
flowchart TD
  Original[Original filename] --> Parse[Extract tokens and technical tags]
  Parse --> Identify[Identify work when metadata is available]
  Identify --> Rules[Apply approved naming rules]
  Rules --> Template[Build plan from layout and naming template]
  Rules --> Suggestions[Optional suggestions]
  Suggestions --> Template
  Template --> Preview[Review changes and conflicts]
  Preview --> Approval{Operator approves}
  Approval -->|Yes| Job[Queue authorized operation]
  Approval -->|Revise| Template
```

Block collisions, ambiguous sidecars, invalid names, traversal, and junction escapes. Keep associated files in the plan so their disposition is visible. Revalidate authorization, root state, and capacity before execution. For cross-volume moves, stage the copy and verify it before any retirement step. Preserve the original on failure, record checkpoints for recovery, and require an explicit policy for retirement. There is no automatic deletion.

```mermaid
flowchart TD
  Plan[Approved move plan] --> Validate{Access and capacity verified}
  Validate -->|No| Block[Block and report]
  Validate -->|Yes| Stage[Copy into staging]
  Stage --> Verify{Staged copy verified}
  Verify -->|No| Preserve[Keep source and record failure]
  Verify -->|Yes| Confirm[Confirm destination and update catalog]
  Confirm --> Policy{Explicit source retirement policy}
  Policy -->|No| Keep[Keep source]
  Policy -->|Yes| Journal[Journal retirement and outcome]
```

## Manage jobs and accounts

Run costly work such as discovery, scans, publication, and file changes as durable jobs. Show waiting, progress, failure, and completion in the Manager. Enforce concurrency and volume limits without requiring the browser to stay connected. Catalog reads remain synchronous. See [runtime boundaries](../runtime.md#actions-and-jobs).

Operators compose [libraries](libraries.md), assign access, and manage accounts in the Manager. Keycloak remains the identity provider. Account creation, editing, and deactivation are supported through a delegated Keycloak service account. End-to-end verification is pending. Password recovery is deferred. Keycloak impersonation requires a delegated grant and auditing. The MovieRecord preview keeps the administrator as the caller and is read-only.
