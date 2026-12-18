# Runtime boundaries

## Activation

Use application.yaml for common settings and application-dev.yaml for the development profile. Production settings can be supplied externally. The Manager requires its configured trusted issuer, audience and JWKS endpoint when the Manager module is active. The TV prototype separately requires its external OIDC issuer and audience when enabled. Explicit --mr.local=true enables the synthetic loopback test mode against development PostgreSQL. Flyway applies the consolidated MovieRecord schema before API use. Never trust a client-supplied issuer. Keycloak via external OIDC first. Embedded issuer remains a candidate requiring key lifecycle, account management and recovery.
Use @ConditionalOnRunner on both configuration and independently discoverable components. Conditions run at registration. Do not query database, hardware or network there. Keep module packages outside broad component scanning and use explicit imports. Example overlay for a worker process using the same image:

```dotenv
MOVIERECORD_FEATURES_API_ENABLED=false
MOVIERECORD_FEATURES_WEBSOCKET_ENABLED=false
MOVIERECORD_FEATURES_JOBSUBMISSION_ENABLED=false
MOVIERECORD_FEATURES_SCHEDULER_ENABLED=false
MOVIERECORD_FEATURES_RUNNER_ENABLED=true
SPRING_MAIN_WEBAPPLICATIONTYPE=none
```

## Actions and jobs

Capability decisions include action, principal, profile, resource, device, readiness and reason. A busy runner can accept queued work. Missing execution capacity is visible as blocked. Reauthorize at execution. Rename preview, rename execution and job submission are distinct. Store logical root ID and safe relative path. Every runner maps its own roots. Never dispatch to a runner lacking access. Serialize conflicting writes by physical identity.

```mermaid
flowchart TD
  Client --> API
  API -->|Persist command| Jobs[(PostgreSQL jobs)]
  Jobs -->|Atomic lease| Runner
  Runner -->|Progress and outbox| Jobs
  Jobs -->|Read events| API
  API -->|WebSocket| Client
  Client -->|Reconcile via REST| API
```

Return accepted with a job ID. Use a unique idempotency key and short claim transaction. Enforce global, runner and resource limits atomically. Long I/O runs outside transactions. Persist checkpoints. On lease loss fence stale writes and reconcile staged files before retrying. Do not replay an irreversible step blindly. Backpressure progress events.

## Libraries

Collections are system groupings (film, anime, drama). Admin builds a draft from collection unions, typed queries and manual choices. Publish revision memberships with unique (revision_id,item_id) and reverse index. JSONB stores query definitions. Closed revisions cannot be edited in place. A viewer with explicit edit rights may request a new revision. Search scope NONE, ASSIGNED or GLOBAL is separate from filtering within a library and global read authorization. An empty grant set never means global. Prevent leaking counts or suggestions.

## Remote playback

Authenticate a paired controller and target. Require both to be authorized for the requested item. Receiver fetches its own playback grant. Never send paths or reusable tokens in commands. Use playback session ID, command ID, monotonic sequence, acknowledgement and actual device state. Expire device registrations. On reconnect discard stale commands and fetch current state. Persist progress on seek, pause, stop and throttled checkpoints. External player supports only verified commands. No remote pause without a confirmed adapter.

## Future work

Evaluate optional local browser emulation of user-provided NES, SNES and Game Boy ROMs. Check core licenses, sandboxing, save isolation and per-profile access before enabling it. Initial scope is catalog only.
