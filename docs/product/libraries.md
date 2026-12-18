# Libraries and profiles

The Manager publishes curated libraries from the catalog for later use in the web viewer and on TV. This page describes the design. See the [acceptance backlog](../backlog.md) for implementation and verification.

| Concept       | Meaning                                                                                       |
| ------------- | --------------------------------------------------------------------------------------------- |
| Catalog       | Indexed metadata for media works and available assets across registered sources.              |
| Collection    | A system grouping such as films, series, anime, documentaries, or games.                      |
| Library       | A curated selection of catalog items, with an editable definition and a published membership. |
| Profile grant | Access to a library under the current profile. Search scope is configured separately.         |

## Compose and publish

The operator combines collections, typed metadata filters, and individual selections. Ratings and audience reputation can help compose a library. Keep rating schemes and sources distinct, and give unknown ratings explicit treatment. A published family library already contains its intended set of items. An age filter during composition does not grant access outside that library.

```mermaid
flowchart TD
  Catalog[Global catalog] --> Collections[Collections]
  Collections --> Builder[Manager library builder]
  Filters[Advanced filters] --> Builder
  Selections[Manual inclusions and exclusions] --> Builder
  Builder --> Preview[Preview membership]
  Preview --> Revision[Publish membership revision]
  Revision --> Profiles[Profiles with current grants]
```

The proposed publication contract persists membership as an immutable revision. Apply pinned inclusions and then exclusions, stage the new membership, and switch the current revision atomically. A failed refresh leaves the previous revision available. Publication shares references to existing media files. Materialization here means stored membership. See the [design record](../decisions.md#library-publishing) for the persistence design.

## Apply profile access

- A profile can browse and filter an assigned library. Removing its grant also removes access on subsequent protected requests.
- Search scope is independent of library navigation. The design distinguishes disabled search, search within assigned libraries, and catalog-wide search with explicit authorization.
- Apply current grants consistently to counts, suggestions, artwork, details, downloads, and playback. Treat an empty grant set as no library access.
- The Manager provides read-only profile preview, independently of Keycloak account impersonation. Preview retains the administrator identity and excludes changes to job state or viewing history.

The initial game catalog covers classification, metadata, and curated libraries. Browser emulation is a future investigation.
