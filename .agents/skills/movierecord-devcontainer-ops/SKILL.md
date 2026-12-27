---
name: movierecord-devcontainer-ops
description: >-
  MovieRecord Dev Container, Compose, NGINX hot-reload, Keycloak provisioning, and CA trust
  operations guide. Activate when modifying .devcontainer/, compose.yaml, devcontainer.json,
  nginx-dev.conf, host CA scripts, or local Keycloak setup.
---

# MovieRecord Dev Container Ops Skill

Follow [docs/devcontainers.md](../../../docs/devcontainers.md) and [.devcontainer/AGENTS.md](../../../.devcontainer/AGENTS.md) as canonical references.

## Non-Negotiable Invariants

1. **Single Dev Container + Persistent Volumes**:
   - `.devcontainer/compose.yaml` is for local development only (never self-hosted production).
   - Preserve named Docker volumes: `pgdata` (PostgreSQL 17 databases), `movierecord-vscode-server`, and `movierecord-gemini` (`/home/vscode/.gemini`). **Never delete `pgdata` to apply config changes.**
   - Keep zero legacy Codex mounts (`/home/vscode/.codex`), ports (`1455`/`1457`), env vars, or extensions.
2. **Network, Ports & Mount Security**:
   - Loopback-only host ports: `127.0.0.1:4200:4200` (NGINX: Manager + `/api` + `/auth` + `/prototypes/`), `127.0.0.1:9080:8080` (Keycloak admin), `127.0.0.1:4173:8080` (`tv` profile). Legacy port `4202` is removed.
   - Do not expose the Docker socket in `.devcontainer/compose.yaml` or disable TLS/certificate checks.
   - Keep `~/.ssh`, `~/.npmrc`, filtered host CA export (`~/.cache/movierecord/devcontainer-ca/public`), `../prototypes`, and `../brand` mounted **read-only**.
3. **NGINX Hot Reload (No Rebuild Needed for Config Edits)**:
   - `.devcontainer/nginx` is bind-mounted as a **directory** (`./nginx:/etc/nginx/conf.d:ro`) to avoid Linux single-file inode pinning on atomic editor saves.
   - After editing `.devcontainer/nginx/nginx-dev.conf`, hot-reload inside the running `nginx` container:
     ```bash
     docker compose -f .devcontainer/compose.yaml exec nginx nginx -t && \
     docker compose -f .devcontainer/compose.yaml exec nginx nginx -s reload
     ```
   - Only when changing **volume mounts or published ports** in `compose.yaml`, recreate **only** the `nginx` container (no Dev Container rebuild, no impact on `db`/`pgdata` or `keycloak`):
     ```bash
     docker compose -f .devcontainer/compose.yaml up -d --force-recreate nginx
     ```
4. **Keycloak Local Provisioning & Theme Location**:
   - Keep Keycloak theme and service customizations under `.devcontainer/keycloak/` (e.g., `.devcontainer/keycloak/themes/movierecord/login/`); **never create an ad-hoc root `infra/` directory**.
   - `scripts/provision-manager-dev.py` ensures local accounts (`admin`/`admin`, `user`/`user`), `movierecord-dev` + admin roles, `loginTheme: "movierecord"`, redirect URIs, and service-account roles exist without overwriting existing accounts.
   - Pass `MR_KEYCLOAK_BOOTSTRAP_USER` / `MR_KEYCLOAK_BOOTSTRAP_PASSWORD` explicitly only for older volumes initialized with legacy bootstrap credentials.

## Verification Steps

1. `python3 scripts/check-devcontainer-config.py` — validates Compose, `devcontainer.json`, directory mount, no `4202`, loopback ports, and no legacy Codex entries.
2. `bash scripts/check-devcontainer.sh` — validates running container mounts (including `$HOME/.gemini`), Java/Node/pnpm toolchains, PostgreSQL, Keycloak, and harness checks. Note any host-injected `/var/run/docker.sock` warning honestly without altering host boundaries.
3. `bash scripts/test-devcontainer-ca.sh` — when modifying CA export/truststore scripts (synthetic temp certs only).
