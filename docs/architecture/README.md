# MovieRecord architecture

MovieRecord starts with the Manager for discovery, file management and normalization. A web viewer follows, then Android TV. The backend is one Java application under `kalfilla.movierecord`. Spring Modulith provides the intended module boundaries, and Angular is the web client. These boundaries let clients reuse the catalog and authorization rules while their interfaces evolve independently.

## System context

This view consolidates the conceptual and consolidated architecture diagrams from the inception. It shows the target design. See the table below for the current implementation.

```mermaid
flowchart LR
  Operator["Operator"] --> Manager["Angular Manager"]
  Viewer["Web viewer · later"] --> Edge["NGINX"]
  TV["Android TV · final phase"] --> Edge
  Manager --> Edge
  Edge --> App["MovieRecord · one Java application"]
  App --> IdP["Keycloak · trusted identity"]
  App --> DB[("PostgreSQL")]
  App --> Storage["Storage adapters"]
  Storage --> Roots["Configured media roots"]
  App --> Providers["Optional analysis and suggestion providers"]
```

| Area                       | Target responsibility                                                                                                | Current repository evidence                                                                                                                                 |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Manager                    | Discover sources, curate the catalog and libraries, preview and approve file operations, and administer user access. | Manager configuration and page entry exist. The app imports film classes that are absent from this checkout.                                                |
| Storage and catalog        | Keep physical locations, media identity and provenance separate. Store indexed facts for offline browsing.           | The physical schema has a limited film record. Discovery and normalization are design work.                                                                 |
| Identity and authorization | Keycloak owns accounts. MovieRecord owns profiles, their library grants, and operation authorization.                | The application contains identity code for the TV and Manager. Account administration delegation and full profile grants still need design and integration. |
| Jobs and integrations      | Persist heavy commands, match work to runners, and resolve live capabilities for clients.                            | Feature condition annotations and provider configuration are scaffolding.                                                                                   |
| Viewer and TV              | Reuse authorized catalog and playback contracts for the web and, later, Android TV.                                  | The TV slice uses synthetic media and HTTP polling. See the [TV implementation](../tv.md) for what the slice supports.                                      |

## Read next

- [Domain and data](domain.md) covers the conceptual models and the actual PostgreSQL schema.
- [Runtime design](runtime.md) covers activation, capability resolution, jobs and authorization.
- [Deployment architecture](deployment.md) separates KALSERVER from the Dev Container.
- [Design record](../decisions.md) and [decision register](../register.md) preserve rationale and decision status.
