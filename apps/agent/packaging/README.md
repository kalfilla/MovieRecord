# MovieRecord Local Discovery Agent Packaging

This directory contains packaging scripts for building self-contained Windows installers and Linux runnable/headless bundles for `apps/agent` (`movierecord-agent.jar`).

## Prerequisites

- **Java 25 (JDK)** including `jpackage` (required for building native installers or app images).
- **Maven** (only required if `apps/agent/target/movierecord-agent.jar` has not been built yet).
- **WiX Toolset** (Windows only, required by `jpackage` to produce `.msi` or `.exe` installers):
  - Install WiX v3 via `winget install WiXToolset.WiXToolset` or from <https://wixtoolset.org/releases/> and ensure its `bin/` directory is on `PATH`.

## Building the Shaded JAR

From the repository root:

```bash
mvn -f apps/agent/pom.xml package -DskipTests
```

This produces `apps/agent/target/movierecord-agent.jar` with `Main-Class: kalfilla.movierecord.agent.AgentApplication`, merged `META-INF/services` entries for Javalin/Jetty, and stripped JAR signature files.

## Windows Installer (`.msi` / `.exe`)

Run `build-installer.ps1` from PowerShell:

```powershell
.\apps\agent\packaging\build-installer.ps1 `
  -ServerUrl "https://movierecord.example.local" `
  -AgentName "$env:COMPUTERNAME" `
  -Format msi `
  -AppVersion 0.1.0 `
  -OutputDir dist
```

Parameters:

| Parameter       | Required | Default             | Description                                                                                                |
| --------------- | -------- | ------------------- | ---------------------------------------------------------------------------------------------------------- |
| `-ServerUrl`    | Yes      | —                   | MovieRecord Manager server URL.                                                                            |
| `-AgentName`    | No       | `$env:COMPUTERNAME` | Identifier shown for this agent.                                                                           |
| `-PairingToken` | No       | _(empty)_           | Optional one-time pairing token written to `agent.ini`. Treat the generated installer as sensitive if set. |
| `-Format`       | No       | `msi`               | Installer format: `msi` or `exe`.                                                                          |
| `-AppVersion`   | No       | `0.1.0`             | Application version embedded in the installer.                                                             |
| `-OutputDir`    | No       | `dist`              | Destination directory for the generated installer.                                                         |

The installer bundles a staged `agent.ini` inside `$APPDIR`, passes `--config $APPDIR\agent.ini` to the launcher, and creates desktop and Start Menu shortcuts under the `MovieRecord` group.

## Linux Bundle & Headless Usage

Run `build-installer.sh`:

```bash
./apps/agent/packaging/build-installer.sh \
  --server-url "https://movierecord.example.local" \
  --agent-name "$(hostname -s)" \
  --output-dir dist \
  --with-systemd
```

Options:

| Flag                    | Required | Default   | Description                                                           |
| ----------------------- | -------- | --------- | --------------------------------------------------------------------- |
| `--server-url URL`      | Yes      | —         | MovieRecord Manager server URL.                                       |
| `--agent-name NAME`     | No       | hostname  | Identifier shown for this agent.                                      |
| `--pairing-token TOKEN` | No       | _(empty)_ | Optional one-time pairing token written to `agent.ini` (`chmod 600`). |
| `--output-dir DIR`      | No       | `dist`    | Destination directory for packaged files.                             |
| `--with-systemd`        | No       | off       | Generates `movierecord-agent.service` for `systemd --user`.           |
| `--with-jpackage`       | No       | off       | Invokes `jpackage` (`--type app-image`) if available on `PATH`.       |
| `--app-version VER`     | No       | `0.1.0`   | Version passed to `jpackage`.                                         |

Generated files in `<output-dir>`:

- `movierecord-agent.jar` — shaded runnable JAR.
- `agent.ini` — pre-configured INI file with permissions `600` (never commit if it contains a pairing token).
- `movierecord-agent.sh` — launcher script that passes `--config <dir>/agent.ini` and forwards extra CLI flags.
- `movierecord-agent.service` — optional `systemd --user` unit file running the launcher with `--headless`.

To install and enable the `systemd --user` service:

```bash
mkdir -p ~/.config/systemd/user
cp dist/movierecord-agent.service ~/.config/systemd/user/movierecord-agent.service
systemctl --user daemon-reload
systemctl --user enable --now movierecord-agent.service
```

To run directly in headless mode:

```bash
./dist/movierecord-agent.sh --headless
```

## CLI Flags

The agent packaging scripts and launcher target the following CLI flags:

| Flag                  | Description                                                                                                               |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `--config <path>`     | Path to `agent.ini` configuration file (`server_url`, `agent_name`, `port`, `allow_mutations`, optional `pairing_token`). |
| `--server-url <url>`  | Override the MovieRecord Manager server URL.                                                                              |
| `--agent-name <name>` | Override the agent display/identifier name.                                                                               |
| `--token <token>`     | Override the one-time pairing token.                                                                                      |
| `--port <port>`       | Override the loopback HTTP port (default `4820`).                                                                         |
| `--headless`          | Disable the Swing/FlatLaf desktop window and run only the loopback server.                                                |

> All flags listed above are actively parsed by `AgentApplication.java` (supporting both `--flag value` and `--flag=value`), with precedence `CLI > MR_AGENT_* env vars > agent.ini > defaults`.

## Security Notes

- Never commit generated installers, `dist/` directories, or `agent.ini` files containing pairing tokens.
- Keep `allow_mutations = false` until you explicitly enable write operations on the agent.
- The local control UI binds strictly to loopback (`127.0.0.1`).
