---
title: Development Workspace (Dev Container)
area: operations
status: active
tags:
  - movierecord
  - devcontainer
  - docker
  - keycloak
  - postgres
---

# MovieRecord development workspace

> [!WARNING]
> **Preserve local data & privacy:** Never delete the named `pgdata` PostgreSQL volume to apply Dev Container or Keycloak configuration changes. Never commit `tests/mockdata-filesystem.json`, log its contents, or point automated tests at it.

MovieRecord uses one VS Code Dev Container providing Java 25, Maven, Node 22, pnpm, and Python. Compose starts PostgreSQL 17 and Keycloak 26.4.7 alongside the workspace, plus NGINX as the local loopback proxy on `http://localhost:4200`. Use Android Studio with Android SDK 35 for Android TV.

After changing `.devcontainer/devcontainer.json` or `.devcontainer/compose.yaml`, use **Dev Containers: Rebuild and Reopen in Container**. This preserves the named Docker volumes (`pgdata`, `movierecord-vscode-server`, and `movierecord-gemini`); never delete `pgdata` to apply configuration changes.

## WSL and host certificates

From a normal WSL user with Docker Engine, Compose/BuildKit, OpenSSL, and VS Code Dev Containers:

```bash
bash .devcontainer/common/prepare-host.sh
docker compose -f .devcontainer/compose.yaml config --services
code .
```

The default source for additional public CAs is `/usr/local/share/ca-certificates` (override with absolute `MOVIERECORD_HOST_CA_DIR`). Expired and leaf certificates in the default source are skipped. Validated public CAs are exported atomically to `~/.cache/movierecord/devcontainer-ca/public`, mounted read-only at build and runtime, and added to Java's custom truststore (`~/.local/share/movierecord/java-cacerts`).

NGINX (`.devcontainer/nginx/nginx-dev.conf`) enforces `Host: localhost:4200` and forwards `/api`, `/auth`, `/v3/api-docs`, and `/swagger-ui.html`. It also serves prototypes directly under `http://localhost:4200/prototypes/` with directory browsing (`autoindex on`): `http://localhost:4200/prototypes/panel.html` opens the UX Design Studio & Showroom and `http://localhost:4200/prototypes/brand/` browses `brand/` assets (legacy port `4202` was removed).

The `.devcontainer/nginx` directory is mounted read-only at `/etc/nginx/conf.d` (rather than a single file bind, avoiding Linux inode pinning on atomic editor saves). Therefore future edits to `.devcontainer/nginx/nginx-dev.conf` can be **hot-reloaded without rebuilding anything**:

```bash
docker compose -f .devcontainer/compose.yaml exec nginx nginx -t && \
docker compose -f .devcontainer/compose.yaml exec nginx nginx -s reload
```

If an existing `nginx` container was created before the directory/prototype binds were added, recreate **only** that service once (`docker compose -f .devcontainer/compose.yaml up -d --force-recreate nginx`) — no Dev Container rebuild and no changes to `db`/`pgdata` or `keycloak` are required. No development TLS certificate or hosts file entry is required.

## Shared tool state

Host bind mounts:

| Host location                     | Mode       | Purpose                                              |
| --------------------------------- | ---------- | ---------------------------------------------------- |
| `~/.m2`                           | Read/Write | Maven repository, user settings, and security config |
| `~/.local/share/movierecord-pnpm` | Read/Write | Shared pnpm store, cache, state, and Corepack cache  |
| `~/.npmrc` (when present)         | Read-only  | npm-compatible user authentication                   |
| `~/.ssh`                          | Read-only  | SSH configuration and keys for Git access            |

Container-local named volumes (preserved across Dev Container rebuilds without mixing host paths):

| Volume                      | Mount path                    | Purpose                                                               |
| --------------------------- | ----------------------------- | --------------------------------------------------------------------- |
| `pgdata`                    | `/var/lib/postgresql/data`    | PostgreSQL 17 databases (`movierecord`, `keycloak`)                   |
| `movierecord-vscode-server` | `/home/vscode/.vscode-server` | Remote IDE server and installed extensions                            |
| `movierecord-gemini`        | `/home/vscode/.gemini`        | Antigravity state, conversations, and worktrees (replaces `~/.codex`) |

Legacy Codex mounts (`~/.codex`), OAuth ports (`1455`/`1457`), env vars (`CODEX_CA_CERTIFICATE`, `CODEX_HOME`), and VS Code extensions have been removed from `.devcontainer/` and replaced by Antigravity with the `movierecord-gemini` named volume.

## PostgreSQL and Keycloak

One PostgreSQL 17 container hosts separate `movierecord` and `keycloak` databases and owner roles initialized via `/docker-entrypoint-initdb.d/10-init-databases.sh` on first volume creation. Spring Boot and Flyway manage MovieRecord's schema; Keycloak manages its own schema and imports `movierecord-dev-realm.json` if missing.

Development credentials are fixed for local-only use:

- Keycloak master admin (fresh volume): `admin` / `admin`
- MovieRecord realm accounts: `admin` / `admin` and `user` / `user`

On container start, `initialize-container.sh` waits for Keycloak readiness via `http://keycloak:8080/realms/movierecord-dev/.well-known/openid-configuration` and runs `python3 scripts/provision-manager-dev.py` to create missing development accounts, update redirect URIs/origins, set 5-minute access token lifetime, and grant service-account user-management roles—preserving existing accounts and passwords.

For existing volumes initialized with the previous bootstrap admin:

```bash
MR_KEYCLOAK_BOOTSTRAP_USER=keycloak-admin MR_KEYCLOAK_BOOTSTRAP_PASSWORD=movierecord \
  python3 scripts/provision-manager-dev.py
```

## Starting the Manager

```bash
pnpm install --frozen-lockfile
```

- **Backend:** Start from Spring Boot Dashboard in VS Code (or `cd apps/backend && mvn spring-boot:run`). Port `8080`, Spring profile `dev` (`application.yaml` + `application-dev.yaml`).
- **Frontend:** Run `start` in NPM Scripts or `pnpm --filter movierecord-web start` (port `4201`). Build the TV target explicitly with `pnpm --filter movierecord-web run build:tv`.
- **URLs:** Manager `http://localhost:4200` · Swagger UI `http://localhost:4200/swagger-ui.html` (or `http://localhost:8080/swagger-ui.html`) · OpenAPI `http://localhost:4200/v3/api-docs` · Keycloak console `http://localhost:9080/admin/`.

## Simulated filesystem

In development, the read-only `storage` module (`MockStorageRepository` / `StorageCatalogService`, configured via `movierecord.storage.mock-file`) reads `tests/mockdata-filesystem.json` strictly as text to build a virtual tree in memory.

- **Git-ignored and dev-only:** Never commit `tests/mockdata-filesystem.json`, log its contents, or point automated tests at it.
- **No disk resolution:** Windows drives and UNC shares inside the JSON are never resolved, mounted, or touched on disk. Real media mounts are declared separately as explicit Compose volumes.
- **Graceful fallback:** Missing or invalid mock files mark the simulated source unavailable without breaking the rest of the Manager.

`scripts/mock-filesystem.ps1` is an operator-run Windows generator; review its sources carefully and never run it against personal collections as part of testing.

## Checks

```bash
bash scripts/check-devcontainer.sh
python3 scripts/check-devcontainer-config.py
bash scripts/test-devcontainer-ca.sh
```

`test-devcontainer-ca.sh` uses temporary directories and synthetic certificates only.
