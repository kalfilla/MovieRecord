# Multi-agent delivery workflow

The root AGENTS.md is the operating agreement. These practices refine it; they do not grant permissions or replace existing architecture and engineering docs.

## Responsibility and dispatch

| Native agent name | Role | Typical output | Edit intent |
| --- | --- | --- | --- |
| architect | Chief Architect | Architecture recommendation, constraints, ADR proposal | Architecture docs only when assigned |
| analyst | Product Analyst | Stories, scope, acceptance and backlog proposal | Requirements/docs by assignment |
| backend | Backend Engineer | Java modules, API, tests | Owned backend paths |
| web | Frontend Engineer | Angular, UI, browser tests | Owned web paths |
| tv | TV Client Engineer | Enrollment, playback, D-pad behavior, tests | Owned TV paths |
| database | Database Engineer | SQL, schema, migration, data validation | Exclusively owned migration/query paths |
| ux-ui | UX/UI and brand designer | Flows, accessibility, SVG masters, typography and export review | Assigned design, prototypes and brand paths |
| security | Security Engineer | Threat model, findings, mitigations | Read-only instruction |
| qa | QA Engineer | Acceptance matrix, test execution, regression tests | Assigned test paths |
| devops | DevOps Engineer | Compose, CI, operational and build checks | Assigned infrastructure/tooling paths |
| standards | Engineering standards specialist | Style guides, extensions, formatters and editor/CI consistency | Assigned conventions and tooling paths |
| reviewer | Code Reviewer | Independent integrated-diff review | Read-only instruction |
| documentation | Documentation Engineer | Verified documentation and knowledge | Assigned docs only |

The primary session is the delivery orchestrator. The architect leads technical strategy but returns recommendations to the primary session; agents do not launch other agents.

## Workflow by complexity

- Local, low-risk request: main session handles the change and relevant verification.
- Bounded feature: analyst if uncertain, relevant implementation specialist(s), QA or reviewer proportional to impact; architect if routing rules apply.
- Cross-domain or high-risk feature: architecture/requirements first, security and other independent discovery in parallel, agree on contracts, implement in coordinated waves, review and test integrated diff, request architecture sign-off as appropriate, document and report.
- Audit: start read-only; run architect, reviewer, security, QA or devops on distinct questions. Report evidence and propose fixes, then seek authorization if the user requested review only.

A concurrency budget of four open spawned-agent threads is the initial project policy, not a measured performance optimum. The main thread is separate. Use waves and close/reuse finished threads through the available client. Model and reasoning preferences inherit by default; raise reasoning for demanding architecture/security/review when supported. Do not select incompatible model IDs.

## Delegation briefing

Send each agent a self-contained assignment:

- Task identifier, user objective and scope/non-scope.
- Base Git revision or exact current state, relevant existing changes.
- Sources, decision statuses, settled shared contracts, required assumptions.
- Read-only or edit intent; explicit allowed paths; forbidden/shared paths.
- Dependency inputs and outputs, acceptance criteria, risk/security focus.
- Required checks, toolchain, expected evidence and return format.
- Ask whether a material blocker requires routing to another specialist.

An agent returns status (done, blocked or partial), recommendation/changes, file and symbol references, checks and their actual results, open decisions, risks and downstream dependencies. Never invent work by an agent. The main session verifies the handoff against the integrated tree.

## Ownership and Git integration

1. Inspect git status and relevant diff before editing. Preserve existing user changes.
2. Agree on shared API/events, schema ownership and acceptance tests. The main session controls shared files (including root AGENTS.md, config, decisions/register/backlog, dependency locks and public contracts) unless it assigns one exclusive writer.
3. For a common checkout, assign disjoint paths. Concurrent reviewers should inspect stable snapshots, not changing intermediate files.
4. If isolation is justified, use Git worktrees on named branches, each with a documented base and single writer. The main session must explicitly coordinate this and verify effective permissions and mounts; spawning a Codex agent does NOT guarantee its own worktree. No automatic creation/deletion, stash, reset, forced branch updates or destructive cleanup. Sequential editing is the fallback.
5. Collect diffs and integrate under the primary session. Check overlap, contracts, migrations, tests and existing changes. Do not auto-merge unresolved conflicts.
6. Review integrated diff independently. Route findings to assigned implementers, recheck fixes, then run relevant combined validation. Commit/push/PR only according to user authorization.

## Example: TV enrollment and remote playback

1. Analyst clarifies pairing, owner/profile behavior, revocation and acceptance.
2. Architect defines boundaries and contracts based on docs/tv.md and docs/runtime.md; security and database investigate risks and constraints in parallel.
3. Main session freezes agreed API/data contract and assigns exclusive migration ownership.
4. Backend, web, TV and database implement non-overlapping areas or follow sequential dependencies. UX design precedes UI implementation if needed.
5. QA tests synthetic pairing, grants, revocation, expired/replayed codes, offline state and resume; security and reviewer assess integrated changes. Hardware and browser limitations are explicit.
6. Architect confirms coherence when needed; main session updates decisions according to status, documentation and delivers a report.

This is an example of desired orchestration, not evidence that production enrollment exists.

## Closing report

State objective, actual agent names and contributions (or delegation unavailable), modified files, accepted/proposed architectural decisions, checks executed with outcome, unmet criteria, residual risks, pending approvals and next actions.
