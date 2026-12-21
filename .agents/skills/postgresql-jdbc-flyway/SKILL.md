---
name: postgresql-jdbc-flyway
description: >-
  PostgreSQL 17, spring-boot-starter-jdbc, and forward-only Flyway migration standards for
  MovieRecord (no JPA/Hibernate). Activate when designing schemas, writing SQL migrations,
  implementing JdbcTemplate repositories, optimizing indexes, working with JSONB, or building
  durable job queues and library revisions.
---

# PostgreSQL 17, JDBC & Flyway Skill

MovieRecord uses **PostgreSQL 17**, **`spring-boot-starter-jdbc`**, and **Flyway** — **not** JPA or Hibernate. See [docs/architecture.md](../../../docs/architecture.md) and [docs/engineering.md](../../../docs/engineering.md).

## SQL & Flyway Standards

- **Style**: Uppercase SQL keywords, `snake_case` tables/columns, explicit `JOIN`s, 4-space indentation, parameterized `?` placeholders everywhere.
- **Forward-only history**: Never modify existing migrations (`V1__initial_schema.sql`, `V2__manager_avatar.sql`, `V3__manager_user_preferences.sql`). Always add `V<N>__<snake_case_description>.sql`.
- **PostgreSQL 17 instant DDL**: Prefer metadata-only operations (`ALTER TABLE ... RENAME TO`, `ADD COLUMN ... NOT NULL DEFAULT <constant>`) and explicit `CHECK` constraints to keep upgrades fast and safe.
- **Naming**: Use `manager_<entity>` for Manager-owned tables (`manager_film`, `manager_user`); avoid colliding with future viewer `profile` entities.
- **Schema ownership**: Keep `movierecord` and `keycloak` databases and owner roles completely separate.

## JSONB Patterns (`manager_user.preferences`, saved queries, extensions)

- Enforce shape at the database boundary:
  ```sql
  ALTER TABLE manager_user
      ADD COLUMN preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
      ADD CONSTRAINT manager_user_preferences_object
          CHECK (jsonb_typeof(preferences) = 'object');
  ```
- Bind JSON strings with `CAST(? AS jsonb)` and read with `col::text` in `JdbcTemplate` (avoids PostgreSQL `PGobject` coupling and keeps unit tests simple).
- Perform partial updates **atomically** in PostgreSQL to eliminate lost-update races:
  ```sql
  INSERT INTO manager_user (subject, preferences)
  VALUES (?, CAST(? AS jsonb))
  ON CONFLICT (subject) DO UPDATE
      SET preferences = COALESCE(manager_user.preferences, '{}'::jsonb) || EXCLUDED.preferences
  RETURNING preferences::text
  ```
- Validate allowlisted keys, types, and nullability in Java (`tools.jackson.*`) before writing.

## Pagination, Durable Jobs & Library Publishing

- **Scoped pagination**: Apply the exact same profile/permission `WHERE` predicate to both content and count queries. Always append a unique tie-breaker (`ORDER BY <allowlisted_col> ASC, id ASC`) and enforce bounded page sizes.
- **Durable jobs (future `jobs` module)**:
  - Use unique idempotency keys, atomic leases (`FOR UPDATE SKIP LOCKED`), heartbeats, monotonically increasing fencing tokens, and per-volume concurrency budgets.
  - Keep long file/network I/O strictly **outside** database transactions.
- **Library revisions (future `catalog` module)**:
  - Store immutable membership revisions (pinned inclusions then exclusions) and switch the active revision pointer atomically so failed refreshes leave the previous revision live.

## Verification

- Verify repository logic with unit tests mocking `JdbcTemplate` (and integration tests when available).
- Run `mvn -f apps/backend/pom.xml test`.
- Explicitly note when a new Flyway migration or PostgreSQL-specific SQL (`RETURNING`, `||`, `CHECK`) has not yet been executed against a live PostgreSQL 17 database. Never delete `pgdata` to rerun migrations.
