# MovieRecord product guide

MovieRecord helps an operator discover media sources, understand what they contain, and organize files with a reviewable plan. It also lets an operator publish curated libraries with explicit profile access. This guide describes the product direction. The [acceptance backlog](../backlog.md) tracks work and verification.

## Delivery order

| Phase         | Goal                                                                                                           | Delivery boundary                                                                                                                                |
| ------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1. Manager    | Discover sources, manage the catalog and files, and normalize names and layouts with suggestions and previews. | The operator can inspect results and approve authorized changes. The flow is verified with synthetic data.                                       |
| 2. Web viewer | Browse and view the libraries available to the active profile.                                                 | Decide in this phase whether to add a viewer section to the Manager SPA or ship a separate web client.                                           |
| 3. Android TV | Use approved libraries with a remote friendly interface and associate a TV with an account.                    | Resume the existing [TV development slice](../tv.md) once the web viewer is established. Pairing and playback verification remain tracked there. |

Discovery, catalog, access rules, and file operations should be usable across clients. Keep their contracts focused on what the current phase needs. The viewer and TV phases can refine those contracts when they bring concrete requirements.

## Guides

- [Manager](manager.md) explains discovery, cataloging, normalization, job progress, and account administration.
- [Libraries and profiles](libraries.md) distinguishes catalog collections, published libraries, and search permissions.
- [Design and prototypes](../design/README.md) records the Manager layout and shows how to open the existing visual experiments.
