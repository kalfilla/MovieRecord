# MovieRecord

MovieRecord includes a runnable TV pairing and control slice. See [TV implementation](docs/tv.md) for runtime details and [Windows notes](INICIO.txt) for device testing.

## Local workspace

From WSL, open the repository in VS Code and use **Dev Containers: Reopen in Container**. The **MovieRecord** workspace starts development PostgreSQL and Keycloak. Follow the [workspace setup](docs/development/devcontainers.md) for host setup, credentials and HTTPS trust.

Build Angular and Spring Boot with `bash scripts/build-tv.sh` inside the workspace. Run `java -jar release/MovieRecord.jar --mr.local=true` to open the synthetic TV lab at http://127.0.0.1:4173. The lab uses development PostgreSQL. Open `apps/android-tv` in Android Studio for Android TV work.

## Codex

Open the root in a trusted workspace. Example request: “Use analyst to specify discovery acceptance tests and architect to review the storage boundary. Keep their edits separate. Ask reviewer to check the resulting diff.” Agent roles are in .codex/agents. Check effective settings in your installed extension. Do not assume a role grants OS permissions.

See [runtime contract](docs/runtime.md) and [TV implementation](docs/tv.md). The root example tests exercise design examples. Integration tests are separate.

## Brand and design review

See [reference review](docs/reference-review.md). The [brand originals](brand/) contain the logo and favicon masters, typography and export instructions. Web assets are served from `apps/web/public`.

Open prototypes/panel.html directly for the Spanish-only layout comparison with simulated data. The alternatives are custom HTML/CSS, independent of framework selection. The local Cascadia Code font includes its OFL license. See docs/paging.md for the Spring Data API proposal.

## Quality gates

Read the [engineering conventions](docs/engineering.md) and [decision register](docs/register.md). Run these commands from the repository root in MovieRecord:

```bash
pnpm install --frozen-lockfile
pnpm run format:check
bash scripts/java-format.sh check
node --test examples/*.test.mjs
```

Use **Format Document** in VS Code to apply the configured XML formatter. Preview generated workspace paths with `bash scripts/clean-workspace.sh`. Pass `--apply` to remove them. Shared dependencies, caches and database volumes remain in place.

The A+C prototype has normal and compact density, collapsible navigation and a read-only TV simulation with fictional profiles. No UI kit has been installed.

See [provider boundary](docs/providers.md). The single Spring configuration is application.yaml. Provider settings are scaffolding until the runtime adapters are implemented.
