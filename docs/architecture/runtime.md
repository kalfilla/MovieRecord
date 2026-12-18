# Runtime design

The default design uses one Java deployment for API, scheduling and work execution. The same image can later run in a worker-only configuration. Package one `application.yaml` and apply environment overrides. Use explicit module imports and dedicated Spring conditions for registration. The packaged configuration and feature condition annotations are present. Durable jobs and provider registration remain design work. See the [runtime contract](../runtime.md) for flags and execution constraints.

## Activation, readiness and authorization

This resolver view adapts the original capability diagrams to show how the Manager obtains actions and how the server enforces them.

```mermaid
flowchart LR
  Config["Feature activation"] --> Resolver["Capability resolver"]
  Readiness["Provider and runner readiness"] --> Resolver
  Resource["Resource and device constraints"] --> Resolver
  Grants["Principal and profile grants"] --> Resolver
  Resolver --> UI["Scoped Manager actions"]
  Resolver --> API["Server command validation"]
  API --> Runner["Recheck at execution"]
```

A configured provider describes intent. Probe runtime readiness and register only available capabilities. The UI can describe disabled, unreachable, unauthorized or degraded actions where appropriate. A busy runner may accept queued work. The server checks authorization independently of the UI, including storage write permission. Use logical asset and root identities at the API boundary. See [provider boundaries](../providers.md) for the proposed adapter contract.

## Durable commands

Reads such as paged catalog search can return synchronously. Expensive scans, analysis, publication and file operations are submitted as jobs. PostgreSQL holds the job, lease, checkpoints and progress. Workers claim compatible work subject to per-volume concurrency budgets and perform long operations outside the claim transaction. An expired lease must fence stale writers. Reconcile staging and committed state before retrying a file operation.

```mermaid
stateDiagram-v2
  [*] --> Queued
  Queued --> Running
  Queued --> Blocked
  Blocked --> Queued
  Running --> Paused
  Paused --> Queued
  Running --> Completed
  Running --> Failed
  Running --> Cancelling
  Cancelling --> Cancelled
  Failed --> Queued: retry after reconciliation
  Completed --> [*]
  Cancelled --> [*]
```

These states recover the proposed inception lifecycle. A command returns a job identifier. Authorized WebSocket events carry progress, and REST snapshots reconcile state after reconnect. The current TV slice uses polling. See the [runtime contract](../runtime.md#actions-and-jobs) for the proposed job flow.

## Identity and provider boundaries

Keycloak is the trusted external identity provider. The web client uses OIDC authorization code with PKCE and the API validates issuer, audience and credentials before checking resource and profile grants. Keycloak account impersonation is delegated and audited. Profile preview in MovieRecord retains the administrator's identity and is read-only. Manager account creation, deactivation and recovery still require a delegation and audit design.

Deterministic parsing and inspection support suggestions. FFprobe is the proposed first media inspection provider. MediaInfo and PyMediaInfo are optional. Spring AI and Ollama remain candidates for local suggestions. Text suggestions and speech identification are independent capabilities. Treat provider results and model output as untrusted data and keep approval, authorization and file changes outside inference. LiteLLM is excluded. Read-only MCP is deferred.
