# MovieRecord — Orchestrator setup (v2)

La guía vigente es [Dev Containers v2](devcontainers.md). Sustituye el procedimiento del primer paquete Orchestrator. Los tres perfiles usan ahora el mismo Compose, una imagen base y scripts de certificados comunes, con Features específicas por lenguaje.

Desde WSL, comprueba:

```bash
bash .devcontainer/common/prepare-host.sh
docker compose -f compose.dev.yaml config --services
code .
```

En VS Code, abre **Dev Containers: Reopen in Container** y selecciona **MovieRecord orchestrator**; si ya existía, reconstruye. Dentro, ejecuta:

```bash
bash scripts/check-orchestrator.sh
bash scripts/test-devcontainer-ca.sh
```

Luego abre Codex y solicita en modo solo lectura la prueba real de los agentes architect, security, reviewer y qa. No requiere levantar la base de datos. Para detalles de certificados del host, credenciales, SSH, ports, troubleshooting, límites y verificación, utiliza la guía enlazada.
