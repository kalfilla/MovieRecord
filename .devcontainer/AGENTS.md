# Dev Container engineering guidance

Keep one MovieRecord Dev Container. `.devcontainer/compose.yaml` owns the workspace and its dependencies. PostgreSQL and Keycloak start with the workspace. Keep application startup and synthetic fixture loading explicit. Use application.yaml for shared Java configuration and application-dev.yaml for the development profile. Keep environment overrides only where a runtime boundary requires them.

The approved WSL binds expose SSH and npmrc read-only. Maven, pnpm and Codex user state are writable. Never read, log, copy or commit credentials, private keys or Codex session history. Never expose the Docker socket or disable certificate checks.

Validate host CA inputs, build-time trust before network installs, runtime trust on restart and Java's truststore independently. Only the public development CA enters the CA export. The local Manager and Keycloak use HTTP through the loopback development proxy. Keep Docker, Compose and real login verification separate from static checks. See docs/development/devcontainers.md.
