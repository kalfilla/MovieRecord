# Domain and data

## Media identity and storage

The conceptual model from the inception separates intellectual identity, edition, playable version and the physical files that provide it. Two files may represent the same work and differ in audio, subtitles, provenance or encoding. A disconnected location changes availability while indexed identity and metadata remain searchable.

```mermaid
erDiagram
  MEDIA_ITEM ||--o{ EDITION : contains
  EDITION ||--o{ MEDIA_VERSION : has
  MEDIA_VERSION ||--o{ MEDIA_FILE : uses
  STORAGE_VOLUME ||--o{ MEDIA_FILE : stores
  MEDIA_FILE ||--o{ VIDEO_STREAM : contains
  MEDIA_FILE ||--o{ AUDIO_STREAM : contains
  MEDIA_FILE ||--o{ SUBTITLE_STREAM : contains
  MEDIA_ITEM ||--o{ EXTERNAL_METADATA : has
```

| Concept                 | Meaning                                                                                                                                                                                                                                                                 |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Media item              | Catalog identity for a film, episode or other content. The design covers films, series, documentaries, anime and games. Series need specials, alternate numbering and uncertain matches. Games start as catalog entries with platform, region and revision where known. |
| Edition and version     | Edition captures variants such as a cut or release. Version describes a playable representation, which may have its own encoding and track set.                                                                                                                         |
| Storage volume and file | A physical asset is addressed by a logical root ID and a relative path. Preserve the observed name and technical tags separately from chosen titles and verified inspection results.                                                                                    |
| Associated files        | Subtitles, artwork, NFO files and extras can accompany a main file. Ambiguous associations require review before a move.                                                                                                                                                |
| External metadata       | Keep identifiers, language, provenance and source-specific ratings alongside local choices. Different rating systems need an explicit comparison policy before filtering across sources.                                                                                |

## Collections, libraries and access

The second model from the inception separates system groupings, editable library definitions and published snapshots. A published revision records membership by reference. Profile grants address the library, and consumers read its published revision.

```mermaid
erDiagram
  PROFILE }o--o{ LIBRARY : accesses
  LIBRARY ||--o{ LIBRARY_REVISION : versions
  LIBRARY_REVISION ||--o{ LIBRARY_ITEM : contains
  LIBRARY_ITEM }o--|| MEDIA_ITEM : references
  LIBRARY ||--o{ LIBRARY_OVERRIDE : defines
  LIBRARY ||--o| SAVED_QUERY : uses
  COLLECTION }o--o{ MEDIA_ITEM : groups
```

The proposed persistence model uses PostgreSQL relational membership with immutable revisions and JSONB for typed saved queries and provider extensions. Library preview applies pinned inclusions and then exclusions. Successful publication switches the active revision atomically. A failed refresh leaves the previous revision active. Search scope is separate from permission to browse a granted library. See [runtime boundaries](../runtime.md#libraries) and [library publishing decisions](../decisions.md#library-publishing).

## Physical schema in the repository

The current [Flyway migration](../../apps/backend/src/main/resources/db/migration/V1__initial_schema.sql) declares two tables. They have no foreign key relationship.

```mermaid
erDiagram
  televisions {
    varchar id PK
    varchar owner_id
    varchar label
    varchar token_hash UK
  }
  manager_film {
    uuid id PK
    varchar title
    integer release_year
  }
```

`televisions.owner_id` is an external identity subject. The unique receiver token hash is persisted, while the development slice keeps pairing and command state in memory. The film table requires a nonblank title, permits an unknown year and indexes title plus ID for ordering. The conceptual tables above are design work. Apply the [migration conventions](../engineering.md) when implementation advances.
