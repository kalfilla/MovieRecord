# Reference review

Static sample of evolWars-main and starfield-wallpaper-main, supplied as ZIP files. No runtime or dependency audit.

| Evidence                                                   | MovieRecord proposal                                                                                                                                           |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| evolWars AGENTS.md and src/app/shared/all-grid/all-grid.ts | Keep standalone Angular, signal inputs, reusable templates, loading and paging. Localize defaults. Separate dense admin grids from the TV catalog.             |
| src/app/core/api.ts                                        | Keep typed Page, error mapping and coalesced renewals. Separate transport, OIDC session, feature models and error mapping. Do not copy ew.refresh persistence. |
| src/Core/Api/Pagination.php                                | Preserve a single validated pagination contract for admin endpoints. Test it across backend and frontend.                                                      |
| src/Core/Security/Visibility.php                           | Apply scope before counts and results. Define explicit policies per domain and deny unknown protected resources. Cover details, artwork and playback too.      |
| docs/backend-architecture.md and src/Feature               | Organize by feature. Queue side effects via business commands rather than generic CRUD.                                                                        |
| playwright.config.ts                                       | Config targets tests/e2e, absent from supplied archive. Include executable tests in source control.                                                            |
| .devcontainer/devcontainer.json                            | Keep Compose conventions. Avoid importing personal credentials or broad privileges by default.                                                                 |
| Starfield files/styles.css                                 | Preserve header, accordion sidebar, dark surface #0a0e0f and accent #00ff88. Use Cascadia Mono for technical text.                                             |

## Selected direction

Spring Modulith in one initial Maven project. Place domain modules directly below kalfilla.movierecord, protect internals and add ApplicationModules.of(MovieRecordApplication.class).verify() once the Spring application exists. Treat the current features package as shared activation infrastructure and explicitly allow dependencies. Test disabled Spring contexts separately.
Keycloak is the first external OIDC provider. Keep account impersonation in its administrative console with narrowly delegated permissions and retained events. Do not give the SPA realm admin privileges. Implement separate read-only preview of effective profile grants with administrator identity intact. No history changes, remote commands or jobs during preview.
Use deterministic normalization first. Optional Spring AI adapter for structured suggestions. Defer Python agent orchestration pending evidence. No inference required for core operations.
