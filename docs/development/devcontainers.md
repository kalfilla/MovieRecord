# MovieRecord development workspace

MovieRecord uses one VS Code Dev Container. It provides Java 25, Maven, Node 22, pnpm and Python. Compose starts PostgreSQL and Keycloak alongside the workspace. Start Angular from the VS Code NPM Scripts panel and Spring Boot from the Spring Boot Dashboard. Use Android Studio with Android SDK 35 for the TV app.

The local NGINX service mounts `nginx-dev.conf` read-only. The Compose bind disables automatic host-path creation so a missing or misresolved file fails clearly instead of becoming a directory.

After changing `.devcontainer/devcontainer.json` or Compose, use **Dev Containers: Rebuild and Reopen in Container** to apply it. This recreates workspace services while keeping the named PostgreSQL volume; do not delete that volume to apply configuration changes.

## WSL and host certificates

Open the repository from a normal WSL account with Docker Engine, Compose and BuildKit, OpenSSL, VS Code WSL and the Dev Containers extension. Review the checkout before trusting it with access to local credentials. Run these commands from its root:

```bash
bash .devcontainer/common/prepare-host.sh
docker compose -f .devcontainer/compose.yaml config --services
code .
```

Select **Dev Containers: Reopen in Container**. The host script also runs during Dev Container initialization. A standalone Compose build skips installation of the Dev Container Features.

The default source for additional public CAs is `/usr/local/share/ca-certificates` in WSL. Set `MOVIERECORD_HOST_CA_DIR` to an absolute directory to override it. The default source may contain expired certificates and leafs, which are skipped. Explicit inputs must pass validation. The script exports public CA certificates atomically. Compose exposes the export through a read-only mount and the container incorporates the approved CAs into the build-time and runtime trust, including Java's truststore.

The Manager uses HTTP at `http://localhost:4200`, with NGINX forwarding identity requests to Keycloak. No development certificate or hosts entry is required. The corporate CA export remains in use for package downloads and other HTTPS connections.

Container startup checks Keycloak through its private Compose address, independently of the Manager's public issuer URL and web proxy. NGINX starts with Compose. Angular and Spring Boot start separately in the workspace.

## Shared tool state

| Host location                     | Purpose                                                    |
| --------------------------------- | ---------------------------------------------------------- |
| `~/.m2`                           | Maven repository, user settings and security configuration |
| `~/.local/share/movierecord-pnpm` | Shared pnpm store, configuration, cache, data and state    |
| `~/.npmrc`, when present          | Read-only npm-compatible user authentication               |
| `~/.ssh`                          | Read-only SSH configuration and keys                       |
| `~/.codex`                        | Persistent Codex configuration and login                   |

Maven and pnpm use writable mounts, shared between rebuilds and containers configured with the same paths. The pnpm mount also holds the Corepack cache for the pinned pnpm executable. Registry login persists in the mounted configuration directory, including `config/auth.ini`. Processes with read access to these locations can use the credentials stored there. Keep registry credentials in user configuration. Run `pnpm install --frozen-lockfile` from the workspace root to install the root and Angular dependencies together.

## PostgreSQL and Keycloak

One PostgreSQL container hosts the `movierecord` and `keycloak` databases with separate owner roles. Its standard initialization hook creates both roles and databases on first volume initialization. Spring Boot and Flyway initialize MovieRecord's schema. Keycloak maintains its schema independently and imports the development realm. Spring datasource and Manager service credentials for this workspace are set in `application-dev.yaml`; Compose keeps its database and Keycloak bootstrap values in the development-only service configuration.

Development passwords are fixed in local development configuration. On a fresh database the Keycloak master account is `admin` / `admin`. When the Dev Container starts, it runs `python3 scripts/provision-manager-dev.py` after Keycloak is ready. This creates MovieRecord accounts `admin` / `admin` and `user` / `user` if missing and retains existing account passwords and roles. It adds the Manager user and catalog administrator roles to the development `admin` when missing. You can run the same command manually to retry. If provisioning fails, startup reports a warning and continues.

Provisioning also updates the development client's redirect URI and origin, sets the access token lifetime to five minutes, and grants the Manager service account user-management roles. The Manager renews the token 15 seconds before expiry. Existing accounts may have different passwords or require profile completion, which the script does not change.

Keycloak imports a realm only if it does not exist. An existing database retains its existing master administrator. To provision with the previous development administrator, run `MR_KEYCLOAK_BOOTSTRAP_USER=keycloak-admin MR_KEYCLOAK_BOOTSTRAP_PASSWORD=movierecord python3 scripts/provision-manager-dev.py`. To use `admin` in the master realm, sign in with the existing administrator and create it explicitly in the Keycloak console. Do not remove the PostgreSQL volume to update a realm.

## Start the Manager

Run `pnpm install --frozen-lockfile` at the repository root. Start the backend using the Spring Boot Dashboard in VS Code. The workspace sets the Spring `dev` profile, so the application loads `application-dev.yaml` without extra command-line options. Start `apps/web` using the NPM Scripts panel or `pnpm --filter movierecord-web start`. NGINX exposes the application at `http://localhost:4200`; its Swagger UI (with light and dark themes) is at `http://localhost:4200/swagger-ui.html`. The backend Swagger UI is also available directly at `http://localhost:8080/swagger-ui.html`; its OpenAPI document is `http://localhost:8080/v3/api-docs`. Through NGINX, the OpenAPI document is at `http://localhost:4200/v3/api-docs`. Open the Keycloak administration console at `http://localhost:9080/admin/`; its host port is 9080. The backend uses port 8080 in the workspace and Angular uses 4201.

The Angular workspace has separate `manager` and `tv` build targets. The normal `start` and `build` scripts select the Manager. The TV prototype is still built explicitly with `pnpm --filter movierecord-web run build:tv`; the repository quality workflow also checks it.

Production configuration is separate from this workspace and supplies credentials via the environment. The architecture is documented in [deployment architecture](../architecture/deployment.md).

## Simulated filesystem

The approved development workflow uses an explicitly enabled backend provider that reads `tests/mockdata-filesystem.json` as a JSON list of full file paths and builds a read-only virtual hierarchy. Windows drive paths and UNC shares in that file represent locations that may eventually be mounted or configured at the backend; the simulated provider must not access their targets. Keep the local file out of Git and logs. Run automated tests with separate synthetic data. Missing or invalid mock data should leave the remaining Manager features usable. The provider and its runtime checks are being implemented; consult the backlog before assuming availability.

`scripts/mock-filesystem.ps1` is the operator's Windows-side generator. It writes `tests/mockdata-filesystem.json` relative to the script's location. Review its configured sources before running it. Run it only on collections you explicitly intend to enumerate; the generated file is ignored by Git.

## Checks

From the workspace, run `bash scripts/check-devcontainer.sh` and `bash scripts/test-devcontainer-ca.sh`. The latter uses temporary directories and synthetic certificates. Verify the CA mount with `findmnt -no OPTIONS -M /tmp/host-ca-certificates`, and check issuer discovery through the proxy, sign-in, container JWKS access and JDBC independently. An editor rebuild should reuse Maven and pnpm state.
