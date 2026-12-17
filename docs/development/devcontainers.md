# MovieRecord development workspace

MovieRecord uses one VS Code Dev Container. It provides Java 21, Maven, Node 22, pnpm and Python. Compose starts PostgreSQL and Keycloak alongside the workspace. Start Angular and Spring Boot explicitly from the terminal. Use Android Studio with Android SDK 35 for the TV app.

## WSL and host certificates

Open the repository from a normal WSL account with Docker Engine, Compose and BuildKit, OpenSSL, VS Code WSL and the Dev Containers extension. Review the checkout before trusting it with access to local credentials. Run these commands from its root:

```bash
bash .devcontainer/common/prepare-host.sh
docker compose -f .devcontainer/compose.yaml config --services
code .
```

Select **Dev Containers: Reopen in Container**. The host script also runs during Dev Container initialization. A standalone Compose build skips installation of the Dev Container Features.

The default source for additional public CAs is `/usr/local/share/ca-certificates` in WSL. Set `MOVIERECORD_HOST_CA_DIR` to an absolute directory to override it. The default source may contain expired certificates and leafs, which are skipped. Explicit inputs must pass validation. The script exports public CA certificates atomically. Compose exposes the export through a read-only mount and the container incorporates the approved CAs into the build-time and runtime trust, including Java's truststore.

Add `127.0.0.1 movierecord.test` to the Windows hosts file. Import the development CA certificate at `~/.cache/movierecord/dev-tls/ca.crt` from WSL into the Windows current user's Trusted Root Certification Authorities. Keep the corresponding private key in WSL. Use [the development issuer](https://movierecord.test:8443/realms/movierecord-dev) in the browser and the application.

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

One PostgreSQL container hosts the `movierecord` and `keycloak` databases with separate owner roles. Its standard initialization hook creates both roles and databases on first volume initialization. Spring Boot and Flyway initialize MovieRecord's schema. Keycloak maintains its schema independently and imports the development realm. The workspace provides the application's datasource environment variables.

Development passwords are intentionally hardcoded in the Compose configuration as `movierecord`; they are for local development only. In the development realm, sign in as `dev-admin` with password `movierecord`. For the Keycloak administration console, use `keycloak-admin` with password `movierecord`.

PostgreSQL initialization scripts run only when the data volume is empty. If a volume was initialized with an earlier schema, keep it and use a separate Compose project name to create a fresh development database volume.

Run the server from the workspace after building the JAR. Use `--mr.local=true` to run the synthetic TV lab on loopback with development PostgreSQL. Once Flyway has initialized the application database, use `bash scripts/dev-fixtures.sh load` and `bash scripts/dev-fixtures.sh clean` from the Dev Container to manage synthetic application fixtures. The development administrator stays in Keycloak. For a fresh pre-V1 schema check, use a disposable PostgreSQL project or volume and keep existing volumes intact.

### HTTPS application check

When the [Manager build inputs](../backlog.md#manager) are available, build the JAR
and run this command inside the container to exercise the development issuer
from the application:

```bash
SERVER_PORT=4174 \
SERVER_SSL_ENABLED=true \
SERVER_SSL_CERTIFICATE=file:/run/movierecord-dev-tls/server.crt \
SERVER_SSL_CERTIFICATE_PRIVATE_KEY=file:/run/movierecord-dev-tls/server.key \
MR_PUBLIC_URL=https://movierecord.test:4174 \
java -jar release/MovieRecord.jar
```

Open https://movierecord.test:4174 in the browser after the application starts.
The existing development CA covers both this listener and Keycloak.

## Checks

From the workspace, run `bash scripts/check-devcontainer.sh` and `bash scripts/test-devcontainer-ca.sh`. The latter uses temporary directories and synthetic certificates. Verify the CA mount with `findmnt -no OPTIONS -M /tmp/host-ca-certificates`, and check Windows issuer discovery, sign-in, container JWKS access and JDBC independently. An editor rebuild should reuse Maven and pnpm state.
