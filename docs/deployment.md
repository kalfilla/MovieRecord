---
title: Deployment & Release Guide
area: operations
status: active
tags:
  - movierecord
  - deployment
  - docker
  - local-install
  - release
---

# MovieRecord deployment and release guide

MovieRecord is a free, self-hosted personal media manager composed of:

1. **Backend** (`apps/backend/`): Java 25, Spring Boot 4.2.1, Spring Modulith 2.2.0 (`Dockerfile`).
2. **Manager SPA + Online Viewer** (`apps/web/`): Angular 22.3 + PrimeNG v22 + Tailwind CSS v4 served by NGINX (`Dockerfile.web`).
3. **Local Discovery Agent** (`apps/agent/`): Java 25 dual-UI client (Javalin loopback web SPA on `127.0.0.1:4820` + Swing/FlatLaf desktop).
4. **PostgreSQL 17 & Keycloak 26.4.7**: Persistent catalog database and OIDC/PKCE identity provider (`deploy/compose.prod.yaml`).

---

## 1. Local all-in-one installation (recommended)

### Linux / macOS / WSL2

```bash
bash scripts/install-local.sh up
```

Options:

- `--port PORT` — Host port for NGINX (default `4200`).
- `--with-ai` — Enables the optional local Ollama container (`profiles: [ai]`).
- `--no-build` — Starts existing images without rebuilding.
- Actions: `up` (default), `stop`, `down`, `status`, `logs`.

On first run, the script creates `deploy/.env.prod` (`chmod 600`) with randomly generated passwords, creates `./deploy/volumes/media-ro` and `./deploy/volumes/media-rw`, and builds/starts the stack via `deploy/compose.prod.yaml`.

### Windows (PowerShell)

```powershell
.\scripts\install-local.ps1 -Action up -Port 4200
```

### Default endpoints

- **Manager SPA**: `http://localhost:4200/manager/`
- **Keycloak Admin**: `http://localhost:4200/auth/admin/` (generated bootstrap password is in `deploy/.env.prod`; never commit that file).
- **Local Discovery Agent**: `java -jar apps/agent/target/movierecord-agent.jar` (control UI at `http://127.0.0.1:4820`).

---

## 2. Multi-component delivery package

Build a reproducible release bundle containing the backend JAR, web SPA archive, Local Discovery Agent (shaded JAR + Linux `systemd --user` bundle + Windows installer kit), deployment manifests, `SHA256SUMS.txt`, and `RELEASE_MANIFEST.json`:

```bash
bash scripts/deliver.sh --version 1.0.0
```

Useful flags:

- `--out-dir DIR` — Custom output folder (default `dist/release-<version>`).
- `--components backend,web,agent,deploy,docker` — Build a subset of components.
- `--skip-tests` — Skip automated quality gates (only for fast local packaging checks).
- `--skip-docker` — Skip building `movierecord-backend:<ver>` and `movierecord-web:<ver>` images.

---

## 3. GitHub Actions CI/CD, Releases, Pages & Wiki

The repository includes four automated workflows under `.github/workflows/`:

| Workflow      | Trigger                                                   | Output                                                                                                                                   |
| ------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `quality.yml` | Push / Pull Request                                       | Formatting, backend/agent/web tests, builds, CA checks, and `check-repo-hygiene.py`.                                                     |
| `release.yml` | Tag `v*` or `workflow_dispatch`                           | GitHub Release with JARs, web tarball, Agent Linux/Windows kits, deploy bundle, `SHA256SUMS.txt`, and Docker images pushed to `ghcr.io`. |
| `pages.yml`   | Push to `main` (`docs/**`, `brand/**`) / Release / manual | Builds and deploys the Starfield documentation site via `scripts/build-pages-site.py`.                                                   |
| `wiki.yml`    | Push to `main` (`docs/**`) / manual                       | Generates and pushes all documentation pages to the GitHub Wiki via `scripts/build-wiki.py`.                                             |

One-time GitHub repository setup:

1. **GitHub Pages:** Open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
2. **GitHub Wiki:** Open the **Wiki** tab once and create the initial empty `Home` page (GitHub requires the wiki repo to exist before `wiki.yml` can push to it).
3. **Create a Release:** Push a tag (`git tag v1.0.0 && git push origin v1.0.0`) or run **Actions → Release & Deploy → Run workflow**.

## 4. Free Docker hosting options

Because MovieRecord is a free personal project, distinguish **image hosting** from **runtime compute**:

- **Free container image registries (build & store images):**
  - **GitHub Container Registry (`ghcr.io`)**: Free for public repositories and generous quota for private ones. Images are built and pushed automatically by `.github/workflows/release.yml`.
  - **Docker Hub**: Free for public images (1 private repository on the free tier).
- **Running the stack for free:**
  - **Local self-hosting (recommended)**: Run `scripts/install-local.sh` (Linux/WSL2) or `scripts/install-local.ps1` (Windows) on your own machine with zero cloud costs and complete media privacy.
  - **Always-free cloud VM (optional, metadata/control plane only)**: **Oracle Cloud Always Free** (ARM Ampere VM, up to 24 GB RAM) can comfortably host PostgreSQL, Keycloak, Backend, and NGINX. Keep personal media files local and connect via the outbound-only **Local Discovery Agent**.
  - Free PaaS tiers (Render, Railway, Fly.io) generally do **not** provide enough persistent RAM/storage for running Keycloak 26 + PostgreSQL 17 + Spring Boot + NGINX together without sleeping or paid upgrades.

---

## 4. Production Keycloak realm & TLS

The parameterized realm template lives at `deploy/keycloak/movierecord-realm.prod.json` and is automatically imported by `keycloak` (`command: ['start', '--import-realm']`) with:

- `realm`: `movierecord`
- `loginTheme`: `movierecord` (Starfield login theme mounted read-only)
- Roles: `movierecord-catalog-admin`, `movierecord-user-admin`, `movierecord-dev`
- PKCE S256 public client: `movierecord`
- Zero hardcoded user passwords.

For HTTPS deployments behind a reverse proxy (Caddy, Traefik, or host NGINX):

1. Set `MR_PUBLIC_URL=https://your-domain.example` and `OIDC_ISSUER=https://your-domain.example/auth/realms/movierecord` in `deploy/.env.prod`.
2. Update `redirectUris` and `webOrigins` in the Keycloak `movierecord` client to match your HTTPS origin.
3. Optionally set `MR_PRIMEUI_LICENSE` in `deploy/.env.prod` (never commit it).
4. `deploy/nginx.prod.conf` already sets `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Content-Security-Policy`, `server_tokens off`, `autoindex off`, and disables `proxy_buffering` on `/api/v1/viewer/` for smooth HTTP `Range` streaming.

---

## 5. PostgreSQL backup and restore

```bash
# Create timestamped backups of movierecord + keycloak databases with SHA-256 sums
bash scripts/db-backup-restore.sh backup

# Restore from a specific backup folder
bash scripts/db-backup-restore.sh restore backups/20261227T120000Z
```

---

## 6. Local Discovery Agent setup

The agent connects **outbound only** to the backend (`POST /api/v1/agent/pair`, `POST /api/v1/agent/heartbeat`) and binds its local control UI strictly to loopback (`127.0.0.1:4820`).

- **Run directly**: `java -jar apps/agent/target/movierecord-agent.jar` (add `--headless` on servers without a display).
- **Linux (`systemd --user`)**: `apps/agent/packaging/build-installer.sh --server-url <URL> --with-systemd`.
- **Windows (`.msi`/`.exe`)**: `apps/agent/packaging/build-installer.ps1 -ServerUrl <URL> -Format msi` (requires JDK 25 + WiX Toolset on Windows).
- Security defaults: `allow_mutations = false`, POSIX `0600` permissions on `agent.ini`, redacted tokens in logs/exports, and `realpath` symlink containment.
