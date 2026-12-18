# MovieRecord design record

Status: proposed except for explicit user requirements. No production services are provisioned. See the [inception crosswalk](inception.md) for the source and status of each design area.

## Delivery order

Deliver the [Manager](product/manager.md) first, with discovery, inventory, file management and reviewable normalization. The web viewer follows. Its placement in the Manager SPA or a separate client remains open. Android TV is the final client phase. Preserve the existing TV prototype and keep shared rules, permissions and jobs reusable by later clients.

```mermaid
flowchart TD
  Browser --> Edge[NGINX and Angular]
  TV --> Edge
  Edge --> API[Java API]
  API --> PG[(PostgreSQL)]
  Worker[Optional separate worker] --> PG
  API --> Storage[Storage adapter]
  Worker --> Storage
  Worker --> AI[Optional local inference]
  Storage --> Roots[Approved Compose mounts]
```

## Development configuration and ports

The development and backend build toolchains use Java 25. Six agent profiles combine product, architecture, implementation, operations and independent review; up to four agent threads may run concurrently, separate from the primary session.

Use Lombok in Java to reduce repetitive code where it improves readability. Prefer Java records for immutable boundary data and constructor injection for dependencies. Lombok dependency and annotation processor setup remain to be implemented and verified with Java 25 before using its annotations.

The approved development workspace uses Angular CLI behind NGINX on localhost:4200, with Spring Boot on 8080, Angular on 4201 and Keycloak exposed locally on 9080. Spring loads common application.yaml and application-dev.yaml for development. This replaces the earlier single packaged YAML and no-profile direction. Development passwords are fixed in the local development YAML; production credentials are supplied externally.

The development Keycloak master account and MovieRecord realm accounts are `admin` / `admin`; the realm also has `user` / `user`. Dev Container startup provisions missing realm accounts after Keycloak is ready. Existing Keycloak volumes and credentials are preserved; use the documented provisioning procedure instead of removing a volume.

## Deployment

Use Compose without Kubernetes. Default to one Java process with API, scheduling and workers. A second deployment of the same image may claim work with API and scheduling disabled. Validate flags at startup. Use atomic job claims, durable leases, heartbeat, fencing against expired workers, idempotency keys and per-volume concurrency budgets. One migration owner per database. PostgreSQL relational core and JSONB for provider extensions. Consolidate MovieRecord schema changes into its initial Flyway migration before V1. Start forward-only history at V1. Keep synthetic fixtures separate from schema migration.
Serve Angular from NGINX, forward API and streaming requests. Keep database and inference private. Use separate persistent configuration, database, artwork and disposable cache. Bind only approved media directories read-only initially. Register explicit Compose mounts only. Keep the Windows-native backend option behind the same storage interface. Defer host agent. Never expose the Docker socket. UNC credentials belong with the mount or host adapter.

## Library publishing

Store work, edition, version, physical asset and associated files separately. Series have episodes, specials and alternate numbering. Games have platform, region, revision and ROM identity. Maintain source-specific age ratings and review counts. Do not compare unrelated classification systems numerically.
Store typed saved queries with field, operator, value and nested boolean groups. Compile to parameterized SQL. Preview, apply persistent inclusions then exclusions, stage immutable membership, compare with the current revision and atomically switch the published pointer. Profile grants reference libraries. A failed refresh leaves the previous revision live. Revocations must affect new playback requests promptly. Do not duplicate files. Restrict every search, image, suggestion, detail, download and playback query by current grants. Include profile and revision in cache keys. Adult home ranking is independent of access. Define episode scope explicitly.

## Rules and capabilities

Use a shared predicate vocabulary, separate effect commands and a versioned approval log. Never evaluate client-authored SpEL. Benchmark trusted read-only predicates before enabling compilation. Expose available, disabled, unreachable, unauthorized and degraded capability states. UI hides unavailable actions except admin diagnostics. Server rechecks on execution. LLM suggestions have no tools or write access. Speech identification and text interpretation use independent providers. Future MCP tools can search authorized libraries and preview changes only.

## Playback

OIDC authorization code with PKCE and stateless JWT resource API. Validate issuer, audience, expiry, scopes and profile grants. Exchange a single-use ticket atomically for a short playback session. Browser uses secure same-origin credentials scoped to playback. Test VLC separately for Range, HEAD, retries and return position. Do not log secrets. Do not rely on a reusable URL for strict single-use semantics. Use bounded streaming and verify cancellation. Disable media proxy buffering. Use authenticated WebSockets for job notifications and playback commands. Reconcile after reconnect via REST. Persist job state separately.

## Product identity

Use the supplied MovieRecord ribbon logo, Cascadia Code for technical text, dark and light semantic tokens. Use A+C with independent sidebar collapse and normal or compact density. Support read-only Android TV simulation per profile in administration. Component library selection remains open.

## Confirmed decisions

Use one MovieRecord Dev Container for Angular and Spring Boot, and Android Studio for Android TV. PostgreSQL and Keycloak start with the workspace. Each service owns its database and login role on one PostgreSQL instance. Reuse user-level Maven and pnpm directories from WSL.

The Manager is the operator entry point for catalog, library and user administration. Account creation, deactivation and initiation of password recovery belong in the Manager workflow. Keycloak remains the identity provider. The backend delegation, recovery flow and audit contract are pending design and validation.

Use Keycloak account impersonation with delegated permission and auditing. Keep MovieRecord profile preview read-only under the original administrator, excluding playback history and job mutations.
Angular standalone components, signal inputs, local signals and computed state, RxJS streams, inject(), typed API errors and separate OIDC session management. Evolve the shared data grid with server sorting and pagination, cross-page selection by query plus exclusions, and persisted columns. Never reuse admin tables for living-room navigation.
Use Cascadia Code for technical text. Disable font ligatures on literal paths, hashes and regex where glyph fidelity matters. Keep the final component library open. See [design and prototypes](design/README.md).

## KALSERVER and device enrollment

Production target is WSL2 with Docker Engine, Compose and Portainer CE. Kubernetes and LiteLLM are excluded. Keep Compose in Git. Portainer belongs to a private management network. Verify unattended Windows reboot, WSL startup, Docker recovery, volume availability and a database restore before deployment. The existing Compose file is for development only.

A TV displays a short-lived single-use code. An already authenticated account approves the named device on the web. This signs the TV into the account without collecting passwords on the TV. Account creation stays on the web. A future QR can open the same approval screen. See [TV contract](tv.md).

## Development CA handling

The MovieRecord Dev Container uses this trust boundary. WSL can store unrelated files, retired certificates and leaf certificates alongside CA roots. Filter the default directory on the host and pass only validated public CAs to Docker. Explicit certificate sources and the prepared Docker input keep strict certificate checks. Compose owns the read-only mount because the Dev Containers CLI dropped the flag on the JSON mount during local testing. See [Dev Container setup](development/devcontainers.md) for the trust boundaries and verification steps.

## Development Compose and credentials

Use a single Compose file at `.devcontainer/compose.yaml` for the workspace and optional TV server profile. Initialize the application and Keycloak roles and databases through PostgreSQL's standard `/docker-entrypoint-initdb.d` hook in the database container. Use the fixed development password `movierecord` for local database and Keycloak accounts; generated credentials add unnecessary friction to this local-only workspace. This configuration is not for deployment. Preserve TLS certificates and strict trust validation for corporate proxies such as Zscaler.

## Development SSH access

The MovieRecord Dev Container uses a read-only Compose bind of the WSL user's `~/.ssh` for direct Git access. Processes with read access can use the host keys. Compose requires the directory to exist on the host. See [Dev Container setup](development/devcontainers.md#shared-tool-state).
