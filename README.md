<div align="center">

<img src="brand/movierecord.svg" alt="MovieRecord" width="420" />

### Self-Hosted Media Discovery, Cataloging & Viewing Platform

Organize movies, series, anime, documentaries, and retro games with a modular **Spring Modulith** backend, an **Angular 22 + PrimeNG v22** Manager SPA, **Keycloak OIDC** security, and an outbound-only **Local Discovery Agent**.

[![Quality CI](https://github.com/kalfilla/MovieRecord/actions/workflows/quality.yml/badge.svg)](https://github.com/kalfilla/MovieRecord/actions/workflows/quality.yml)
[![Release](https://github.com/kalfilla/MovieRecord/actions/workflows/release.yml/badge.svg)](https://github.com/kalfilla/MovieRecord/releases)
[![Pages](https://github.com/kalfilla/MovieRecord/actions/workflows/pages.yml/badge.svg)](https://kalfilla.github.io/MovieRecord/)
[![Wiki](https://github.com/kalfilla/MovieRecord/actions/workflows/wiki.yml/badge.svg)](https://github.com/kalfilla/MovieRecord/wiki)

![Java 25](https://img.shields.io/badge/Java-25-ED8B00?style=flat-square&logo=openjdk&logoColor=white)
![Spring Boot 4.2](https://img.shields.io/badge/Spring%20Boot-4.2.1-6DB33F?style=flat-square&logo=springboot&logoColor=white)
![Angular 22](https://img.shields.io/badge/Angular-22.3-DD0031?style=flat-square&logo=angular&logoColor=white)
![PrimeNG 22](https://img.shields.io/badge/PrimeNG-22.1-06B6D4?style=flat-square)
![PostgreSQL 17](https://img.shields.io/badge/PostgreSQL-17-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![Keycloak 26](https://img.shields.io/badge/Keycloak-26.4.7-4D4D4D?style=flat-square&logo=keycloak&logoColor=white)

**[Documentation Site](https://kalfilla.github.io/MovieRecord/)** · **[GitHub Wiki](https://github.com/kalfilla/MovieRecord/wiki)** · **[Releases](https://github.com/kalfilla/MovieRecord/releases)** · **[Deployment Guide](docs/deployment.md)**

<br />

<img src="docs/assets/manager-prototype.webp" alt="MovieRecord Manager SPA" width="90%" />

</div>

---

## Highlights

| Area                            | What you get                                                                                                                                                                                                                                 |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Manager SPA + Online Viewer** | Angular 22.3 (zoneless), PrimeNG v22 (Community), Tailwind CSS v4, **9 Starfield themes + `system`**, proportional density (`compact`/`standard`/`spacious`), trilingual UI (`en` / `es` / `ca`), and HTTP `Range` media streaming.          |
| **Local Discovery Agent**       | Standalone **Java 25** dual-UI client (Javalin loopback Web SPA at `127.0.0.1:4820` + Swing/FlatLaf desktop). Outbound-only HTTPS pairing, `allow_mutations = false` default, POSIX `0600` `.ini`, and `realpath` symlink escape protection. |
| **Spring Modulith Backend**     | 7 sibling modules (`features`, `security`, `storage`, `jobs`, `catalog`, `viewer`, `manager`), PostgreSQL 17 JDBC + Flyway `V1`–`V11`, RFC 9457 `ProblemDetail`, durable jobs, and circuit breakers.                                         |
| **Security by Default**         | Keycloak 26.4.7 OIDC + PKCE (`RS256` stateless JWT), fail-closed `401`/`403` AuthZ negative suite, viewer profile PIN brute-force lockout (`429 PIN_LOCKED`), zero Docker socket exposure in production, and automated repo hygiene gate.    |
| **100% Free & Self-Hosted**     | One-command Docker Compose installer for Linux/macOS/WSL2/Windows, automated multi-component release bundles, checksums, and free container images on **GHCR**.                                                                              |

---

## Architecture

```mermaid
flowchart LR
  User["Browser (Manager + Viewer)"] -->|HTTPS / OIDC PKCE| Nginx["NGINX Proxy"]
  Nginx --> SPA["Angular 22 + PrimeNG v22\nTailwind CSS v4"]
  Nginx --> API["Spring Boot 4.2.1\nSpring Modulith 2.2.0 (Java 25)"]
  Nginx --> KC["Keycloak 26.4.7 (RS256)"]
  API --> PG["PostgreSQL 17\nJDBC + Flyway V1–V11"]
  Agent["Local Discovery Agent\nJava 25 + Javalin (4820) + Swing"] -->|Outbound HTTPS pair/heartbeat| API
```

---

## Quick Start (Local Docker Compose)

Run the entire stack locally with auto-generated secrets and zero cloud costs:

```bash
# Linux / macOS / WSL2
bash scripts/install-local.sh up

# Windows PowerShell
.\scripts\install-local.ps1 -Action up -Port 4200
```

Options: `--port PORT`, `--with-ai` (enables optional local Ollama profile), `--no-build`, `stop`, `down`, `status`, `logs`.

- **Manager SPA:** `http://localhost:4200/manager/`
- **Keycloak Admin:** `http://localhost:4200/auth/admin/` (generated password stored in git-ignored `deploy/.env.prod`)
- **Local Discovery Agent:** `java -jar apps/agent/target/movierecord-agent.jar` (control UI at `http://127.0.0.1:4820`)

### Pull Prebuilt Images (GHCR)

```bash
docker pull ghcr.io/kalfilla/movierecord/backend:latest
docker pull ghcr.io/kalfilla/movierecord/web:latest
```

---

## Automated GitHub Actions Workflows

| Workflow                                       | Trigger                                                   | Purpose                                                                                                                                                                                             |
| ---------------------------------------------- | --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`quality.yml`](.github/workflows/quality.yml) | Push / PR                                                 | Runs formatting, Java/Web tests, builds, agent packaging, CA checks, and repo hygiene gate.                                                                                                         |
| [`release.yml`](.github/workflows/release.yml) | Tag `v*` / manual                                         | Builds release artifacts (`MovieRecord.jar`, web SPA tarball, Agent JAR + Linux/Windows kits, deploy bundle, `SHA256SUMS.txt`), creates a **GitHub Release**, and pushes Docker images to **GHCR**. |
| [`pages.yml`](.github/workflows/pages.yml)     | Push to `main` (`docs/**`, `brand/**`) / Release / manual | Builds the Starfield documentation site via [`scripts/build-pages-site.py`](scripts/build-pages-site.py) and deploys it to **GitHub Pages**.                                                        |
| [`wiki.yml`](.github/workflows/wiki.yml)       | Push to `main` (`docs/**`) / manual                       | Generates Markdown pages via [`scripts/build-wiki.py`](scripts/build-wiki.py) and syncs them automatically to the **GitHub Wiki**.                                                                  |

To publish a new release:

```bash
git tag v1.0.0
git push origin v1.0.0
```

### Build a Delivery Bundle Locally

```bash
bash scripts/deliver.sh --version 1.0.0
```

---

## Documentation

Browse the full documentation on **[GitHub Pages](https://kalfilla.github.io/MovieRecord/)**, the **[GitHub Wiki](https://github.com/kalfilla/MovieRecord/wiki)**, or directly in this repository:

- [Product & Flows](docs/product.md)
- [Architecture](docs/architecture.md)
- [Deployment & Releases](docs/deployment.md)
- [Design System](docs/design-system.md)
- [Engineering Standards](docs/engineering.md)
- [Decisions Register](docs/decisions.md)
- [Acceptance Backlog](docs/backlog.md)
- [Dev Container Setup](docs/devcontainers.md)
- [Local Discovery Agent Packaging](apps/agent/packaging/README.md)

---

## Development & Quality Gates

Open the repository in VS Code with **Dev Containers: Reopen in Container** (see [workspace setup](docs/devcontainers.md)). Run verification checks from the repo root:

```bash
pnpm install --frozen-lockfile
bash scripts/java-format.sh check
python3 scripts/check-agents.py
python3 scripts/check-repo-hygiene.py
pnpm test
pnpm --filter movierecord-web build
cd apps/backend && mvn -B test
cd apps/agent && mvn -B test package
```
