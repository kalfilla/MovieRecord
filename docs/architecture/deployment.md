# Deployment architecture

## KALSERVER target

The approved host stack is Windows with WSL2, Docker Engine, Compose and Portainer CE. The diagram adapts the final KALSERVER view from the inception. It describes a target. The repository's Dev Container Compose is for development.

```mermaid
flowchart LR
  Browser[Browser]
  subgraph Server["KALSERVER · planned Compose"]
    Edge["NGINX<br/>SPA, assets and proxy"]
    Backend["MR-Backend<br/>API and future streaming"]
    Identity["Keycloak<br/>Authentication"]
    Database[(PostgreSQL)]
    Media[(Media files)]
  end
  Browser -->|"1. Requests SPA and API"| Edge
  Edge -->|"2. Returns SPA and assets"| Browser
  Edge -->|"/api"| Backend
  Edge -->|"/auth"| Identity
  Backend -->|"Reads and writes data"| Database
  Identity -->|"Reads and writes identity"| Database
  Browser -.->|"3. Future: requests /stream"| Edge
  Edge -.->|"4. Future: forwards /stream"| Backend
  Backend -.->|"5. Future: reads file"| Media
  Media -.->|"6. Future: returns content"| Backend
  Backend -.->|"7. Future: sends stream"| Edge
  Edge -.->|"8. Future: delivers stream"| Browser
```

The dashed streaming path is proposed and not implemented. `/stream` illustrates a future endpoint; its contract remains open. Benchmark bounded memory, temporary storage, first byte, range and seek requests, cancellation and client compatibility. Direct NGINX delivery following backend authorization remains an alternative to assess.

- Serve Angular through NGINX and route API requests through the same edge. Keep databases, management and optional inference private. Give MovieRecord and Keycloak separate databases and roles when sharing a PostgreSQL instance.
- Register only explicitly configured storage mounts. Start read-only. Enable write access for approved roots and check that each operation is authorized. Keep UNC credentials at the host or mount boundary. Never expose the Docker socket to MovieRecord.
- Keep configuration, database and artwork persistence separate from disposable cache. A future native Windows runner can resolve approved roots behind the same storage boundary. The host agent is deferred. Kubernetes and LiteLLM are excluded.
- Before deployment, verify unattended restart, WSL and Docker recovery, volume availability and a database restore. See the [design record](../decisions.md#kalserver-and-device-enrollment) and [release checklist](../deployment/release-checklist.md).

## Development workspace

The [Dev Container instructions](../development/devcontainers.md) describe the active configuration. One workspace supplies Angular and Spring Boot tooling, with development PostgreSQL and Keycloak started by Compose. The optional TV server profile publishes the backend on host-local port 4173 and uses container port 8080. Android TV development uses Android Studio. Use only synthetic fixtures in the development workspace and keep the production collection and credentials outside it.
