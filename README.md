# MovieRecord

MovieRecord discovers, catalogs, and helps organize media. Delivery starts with discovery and file management in the Manager, followed by the web viewer and Android TV. Start with the [project documentation](docs/README.md) for product flows, architecture, engineering rules, and current status.

## Local workspace

From WSL, open the repository in VS Code and use **Dev Containers: Reopen in Container**. The **MovieRecord** workspace starts development PostgreSQL and Keycloak. Follow [workspace setup](docs/devcontainers.md) for host setup and local sign-in.

The Dev Container provisions missing development accounts when it starts. Inside the workspace, install dependencies:

```bash
pnpm install --frozen-lockfile
```

Start Spring Boot using the Spring Boot Dashboard in VS Code (or `cd apps/backend && mvn spring-boot:run`). In the NPM Scripts panel, run `start` under `apps/web`, or run `pnpm --filter movierecord-web start`. Open [the Manager](http://localhost:4200). New development realms provide `admin` / `admin` and `user` / `user`. Existing accounts are preserved. See [workspace setup](docs/devcontainers.md) for existing Keycloak volumes and troubleshooting.

## Agent harness

Specialist subagent definitions live in `.agents/plugins/movierecord/agents/` as portable Markdown with YAML frontmatter (automatically discovered by Antigravity). See [docs/agents.md](docs/agents.md) for roles, workflow, and ownership rules. Validate the harness structure with:

```bash
python3 scripts/check-agents.py
```

## Brand and design review

See [docs/design-system.md](docs/design-system.md) for the Starfield × MovieRecord Command Center identity, semantic tokens, proportional 3-level `--density-scale` (`standard`, `comfy`, `compact`), configurable header, and typography (`Allerta Stencil` + `Cascadia Code` + `system-ui`). Brand sources and local OFL fonts live in [brand/](brand/).

Browse the prototypes directory at `http://localhost:4200/prototypes/` (UX Design Studio at `http://localhost:4200/prototypes/panel.html`, served by NGINX or locally via `pnpm run prototypes` on port `4205`) for the trilingual (`en`/`es`/`ca`) interactive prototype, 20-effect Starfield Glitch Logo playground, and Design System showroom using synthetic data.

## Quality gates

Read [engineering conventions](docs/engineering.md) and [decisions](docs/decisions.md). Run these commands from the repository root in MovieRecord:

```bash
pnpm install --frozen-lockfile
pnpm run format:check
bash scripts/java-format.sh check
python3 scripts/check-agents.py
node --test examples/*.test.mjs
cd apps/backend && mvn test
```

Use **Format Document** in VS Code to apply the configured XML formatter. Preview generated workspace paths with `bash scripts/clean-workspace.sh`. Pass `--apply` to remove them. Shared dependencies, caches, and database volumes remain in place.

Spring uses `application.yaml` and the development-specific `application-dev.yaml`. Provider settings are scaffolding until the runtime adapters are implemented; see [docs/architecture.md](docs/architecture.md).
