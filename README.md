# MovieRecord

First runnable TV slice. See [INICIO.txt](INICIO.txt) for Windows and [TV](docs/tv.md) for runtime details. The release ZIP includes an executable Spring Boot JAR with the compiled Angular frontend and a test Android TV APK. A source checkout excludes release binaries.

Run `bash scripts/build-tv.sh` with JDK 21, Maven and Node 22. Start `java -jar release/MovieRecord.jar --mr.local=true` and open http://127.0.0.1:4173. The older Node lab uses the same port. Run only one at a time.

## Local workspace

From the WSL checkout, follow the [Dev Container setup](docs/development/devcontainers.md). Open the root with VS Code and use **Dev Containers: Reopen in Container** to select **MovieRecord orchestrator** for full-stack development. It provides Java, Maven and Node in one window and checkout for API, web and Codex work. VS Code prepares the public CA export and installs the profile's Features. Before building the base image manually with Compose, run `bash .devcontainer/common/prepare-host.sh` as your normal WSL user. Compose alone skips the Features.

The web and backend profiles are available for focused checks. In the orchestrator, run `node --test examples/*.test.mjs` and the Java checks from the same checkout. Docker Compose services are managed from WSL. The named database volume persists. Credentials are disposable local defaults. Never reuse them in production.
The images and ports are provisional development choices. The workspace formatter is locked. Production hardening is pending. Java and Node containers are idle shells. Do not mount personal files.

## Codex

Open the root in a trusted workspace. Example request: “Use analyst to specify discovery acceptance tests and architect to review the storage boundary. Keep their edits separate. Ask reviewer to check the resulting diff.” Agent roles are in .codex/agents. Check effective settings in your installed extension. Do not assume a role grants OS permissions.

See [runtime contract](docs/runtime.md) and [TV implementation](docs/tv.md). The root npm tests exercise design examples. Integration tests are separate.

## Brand and design review

See [reference review](docs/reference-review.md). The logo and favicon are in apps/web/public/brand.

Open prototypes/panel.html directly for the Spanish-only layout comparison with simulated data. The alternatives are custom HTML/CSS, independent of framework selection. The local Cascadia Code font includes its OFL license. See docs/paging.md for the Spring Data API proposal.

## Quality gates

Read [engineering conventions](docs/engineering.md) and [decision register](docs/register.md). In the orchestrator, run `bash scripts/java-format.sh check` for Java and `npm ci --ignore-scripts`, `npm run format:check` and `npm test` for web. Run from the repository root. The write modes `bash scripts/java-format.sh write` and `npm run format` process all supported source files, so review the diff. GitHub Actions applies both format checks without editing files.

The A+C prototype has normal and compact density, collapsible navigation and a read-only TV simulation with fictional profiles. No UI kit has been installed.

See [provider boundary](docs/providers.md). The single Spring configuration is application.yaml. Provider settings are scaffolding until the runtime adapters are implemented.
