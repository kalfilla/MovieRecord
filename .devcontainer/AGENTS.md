# Dev Container engineering guidance

Keep backend, web and orchestrator profiles consistent for common mounts, CA propagation, authentication callbacks, SSH agent forwarding, editor settings and common Features. Keep language-specific Features and forwarded ports aligned with actual service contracts. Before changing one common setting, inspect and update every affected profile. Use the root Compose file and shared image scripts as sources of truth; do not reintroduce duplicated toolchain Dockerfiles.

The approved development SSH bind exposes the WSL user's SSH directory read-only through the shared Compose file. Never read, log, copy or commit private key contents. The shared Codex home is sensitive and writable for authentication refresh; never read, log, copy, commit or transmit its credentials or session history. No Docker socket, privileged mode, seccomp bypass, production paths or TLS verification bypass by default. Any exceptions require human approval.

Validate host CA inputs, build-time trust before network installs, runtime trust on each start and Java's truststore independently. Do not copy private keys or certificate bundles as trust anchors, do not disable certificate validation, and do not mutate WSL trust from container lifecycle hooks. Never invent runtime validation: distinguish static checks, actual builds, TLS handshakes and authentication success.

Use Dev Container Features for per-profile languages and common tooling. Do not assume Docker Compose alone performs Feature installation. Keep lifecycle hooks idempotent and avoid automatic dependency installs, database migrations, application startup or access to personal data. See docs/development/devcontainers.md.
