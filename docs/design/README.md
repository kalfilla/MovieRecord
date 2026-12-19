# Design and prototypes

## Manager design

The accepted starting layout combines the lateral navigation and content area of concept A with the compact treatment of concept C. Normal and compact density are independent of whether the left sidebar is collapsed. Use semantic color tokens for light and dark themes. Use Cascadia Code for technical values, with ligatures disabled where literal paths, hashes, or expressions need to be read precisely.

Show visible focus, make controls operable with a keyboard, and use text as well as color for state and feedback. Keep administrative grids separate from the living room experience. The Angular component library remains open. Angular Material/CDK, PrimeNG/Sakai, CoreUI, and a custom design system built on CDK were explored.

The approved Manager direction uses the Starfield palette, with dark, light and system themes, and more prominent Cascadia Code across navigation, headings, tables and controls. The original MovieRecord logo belongs in a compact header that shrinks on scroll; the avatar opens profile and sign-out actions without a visible account name. Keep the sidebar collapsible and independent of density, generate breadcrumbs from routes, place language selection in the profile, and center the copyright starting in 2026.

Adapt reusable patterns from EvolWars into MovieRecord components: grid and paginator, icons, dialogs and confirmations, feedback, headings, header and footer. Record dialogs should support copyable deep links to view and edit, synchronized with browser history and authorization. The current users API requires an authorized individual-user read before direct links can retrieve a record outside the visible page. The copied URL must not contain credentials, tokens or physical paths. Cross-page selection, persistent columns and server-side filtering and sorting remain future work until their API contracts exist. These directions require implementation and browser verification; the existing prototype capture below is not evidence that they work.

## Brand assets

![MovieRecord ribbon mark](../../brand/movierecord.svg)

The [brand source folder](../../brand/README.md) holds the editable logo and favicon, raster references, typography and export instructions. Web assets are in [the public brand folder](../../apps/web/public/brand/). Use versioned assets for screenshots and documentation.

## Open the prototypes

![Manager prototype with sidebar, status cards, and job list](../assets/manager-prototype.webp)

Current capture of the versioned Manager prototype with synthetic data. The inception export references earlier images but does not embed their files.

| Resource                                                  | How to use it                                                             | Scope                                                                                                                     |
| --------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| [Visual Manager panel](../../prototypes/panel.html)       | Open the file in a browser. Try the density, sidebar, and theme controls. | Spanish design prototype with synthetic data.                                                                             |
| TV profile preview in the visual panel                    | Open the TV view and switch between sample profiles.                      | Read-only design simulation. The Android TV app is a later delivery phase.                                                |
| [Remote control demo](../../prototypes/remote/server.mjs) | From the root, run `pnpm run demo` and open `http://127.0.0.1:4173`.      | Loopback prototype with an in-memory registry and a synthetic clip. See the [demo instructions](../tv.md#node-prototype). |

## Run the examples

From the repository root, run `node --test examples/*.test.mjs`. The [library examples](../../examples/library.test.mjs) cover publication, explicit overrides, and naming previews. The [runtime examples](../../examples/runtime.test.mjs) cover concurrency, capability checks, and search scope. The [TV example](../../examples/tv.test.mjs) covers the demo registry. These are executable design examples using synthetic data.
