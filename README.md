# MovieRecord

MovieRecord discovers, catalogs, and helps organize media. Delivery starts with discovery and file management in the Manager, followed by the web viewer and Android TV. Start with the [project documentation](docs/README.md) for product flows, architecture, and design status.

## Local workspace

From WSL, open the repository in VS Code and use **Dev Containers: Reopen in Container**. The **MovieRecord** workspace starts development PostgreSQL and Keycloak. Follow the [workspace setup](docs/development/devcontainers.md) for host setup and local sign-in.

The Dev Container provisions missing development accounts when it starts. Inside the workspace, install dependencies:

```bash
pnpm install --frozen-lockfile
```

Start Spring Boot using the Spring Boot Dashboard in VS Code. In the NPM Scripts panel, run `start` under `apps/web`, or run `pnpm --filter movierecord-web start`. Open [the Manager](http://localhost:4200). New development realms provide `admin` / `admin` and `user` / `user`. Existing accounts are preserved. See [workspace setup](docs/development/devcontainers.md) for existing Keycloak volumes and troubleshooting.

## Codex

Open the root in a trusted workspace. Example request: “Use analyst to specify discovery acceptance tests and architect to review the storage boundary. Keep their edits separate. Ask reviewer to check the resulting diff.” Agent roles are in .codex/agents. Check effective settings in your installed extension. Do not assume a role grants OS permissions.

See [Codex setup](.codex/docs/codex-setup.md) and the [agent workflow](.codex/docs/agent-workflow.md). The root example tests exercise design examples. Integration tests are separate.

## Brand and design review

See [design, prototypes, and examples](docs/design/README.md) for the visual direction and the [brand originals](brand/) for source assets.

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

See [provider boundary](docs/providers.md). Spring uses application.yaml and the development-specific application-dev.yaml. Provider settings are scaffolding until the runtime adapters are implemented.
