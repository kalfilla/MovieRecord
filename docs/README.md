# MovieRecord documentation

MovieRecord discovers and catalogs media across configured storage, helps an operator review and normalize files, and publishes curated libraries to viewers. Delivery starts with the Manager, followed by the web viewer and Android TV.

| Start here                                           | What it covers                                                                |
| ---------------------------------------------------- | ----------------------------------------------------------------------------- |
| [Product](product/README.md)                         | Scope, audience, delivery order, and current status                           |
| [Manager](product/manager.md)                        | Discovery, metadata, suggestions, preview, approval, and file operations      |
| [Libraries and profiles](product/libraries.md)       | Collections, publication, profile permissions, and search                     |
| [Architecture](architecture/README.md)               | System boundaries, conceptual and physical models, runtime, and deployment    |
| [Design, prototypes, and examples](design/README.md) | Visual direction, source artwork, runnable prototypes, and synthetic examples |
| [Inception crosswalk](inception.md)                  | Source decisions, open questions, and inventory of original diagrams          |

## Reference and delivery

- Contracts: [runtime](runtime.md), [paging](paging.md), [providers](providers.md), and [TV](tv.md).
- Project records: [decision register](register.md), [design record](decisions.md), and [acceptance backlog](backlog.md).
- Developing and operating: [local workspace](development/devcontainers.md), [engineering conventions](engineering.md), and [release checklist](deployment/release-checklist.md).
- Working with agents: [Codex setup](../.codex/docs/codex-setup.md) and [agent workflow](../.codex/docs/agent-workflow.md).

Update the owning reference and decision record when a decision changes. Use Mermaid for diagrams that remain legible as text. For diagrams that need manual layout, keep the editable Draw.io file beside its exported SVG and embed the SVG. Keep visual assets traceable to their source and describe their status in the caption.
