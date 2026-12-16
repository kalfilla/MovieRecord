# MovieRecord

First runnable TV slice. See [INICIO.txt](INICIO.txt) for Windows and [TV](docs/tv.md) for runtime details. The release ZIP includes an executable Spring Boot JAR with the compiled Angular frontend and a test Android TV APK. A source checkout excludes release binaries.

Run `bash scripts/build-tv.sh` with JDK 21, Maven and Node 22. Start `java -jar release/MovieRecord.jar --mr.local=true` and open http://127.0.0.1:4173. The older Node lab uses the same port. Run only one at a time.

## Local workspace

Install Docker with Compose and VS Code Dev Containers on the development machine. From the repository root run `docker compose -f compose.dev.yaml config` then `docker compose -f compose.dev.yaml up -d --build`. Open the same root in two VS Code windows and select a different Dev Container configuration in each using Dev Containers: Reopen in Container. Both use the same project and mount. Keep simultaneous edits disjoint. The web service resolves backend by its Compose service name. Browser requests should use relative paths through a development proxy when serving the frontend separately.
In web run `node --test examples/*.test.mjs`. In backend check `java -version`, `mvn -version`, `ffprobe -version`, `ffmpeg -version` and `mediainfo --Version`. Stop from the host with `docker compose -f compose.dev.yaml down`. The named database volume persists. Credentials are disposable local defaults. Never reuse them in production.
The images and ports are provisional development choices. The workspace formatter is locked. Production hardening is pending. Java and Node containers are idle shells. Do not mount personal files.

## Codex

Open the root in a trusted workspace. Example request: “Use analyst to specify discovery acceptance tests and architect to review the storage boundary. Keep their edits separate. Ask reviewer to check the resulting diff.” Agent roles are in .codex/agents. Check effective settings in your installed extension. Do not assume a role grants OS permissions.

See [runtime contract](docs/runtime.md) and [TV implementation](docs/tv.md). The root npm tests exercise design examples. Integration tests are separate.

## Brand and design review

See [reference review](docs/reference-review.md). The logo and favicon are in apps/web/public/brand.

Open prototypes/panel.html directly for the Spanish-only layout comparison with simulated data. The alternatives are custom HTML/CSS, independent of framework selection. The local Cascadia Code font includes its OFL license. See docs/paging.md for the Spring Data API proposal.

## Quality gates

Read [engineering conventions](docs/engineering.md) and [decision register](docs/register.md). In the backend container run `bash scripts/java-format.sh check` or `bash scripts/java-format.sh write`. In the web container run `npm ci --ignore-scripts`, then `npm run format:check` or `npm run format`, and `npm test`. Run from the repository root. The write commands process all supported source files, so review the diff. The two containers share this checkout. GitHub Actions applies both checks without editing files.

The A+C prototype has normal and compact density, collapsible navigation and a read-only TV simulation with fictional profiles. No UI kit has been installed.

See [provider boundary](docs/providers.md). The single Spring configuration is application.yaml. Provider settings are scaffolding until the runtime adapters are implemented.
