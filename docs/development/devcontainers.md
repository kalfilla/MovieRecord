# MovieRecord — Dev Containers v2

Este documento sustituye el procedimiento de Dev Containers del starter y del paquete Orchestrator anterior. Está basado en las configuraciones recuperadas de MovieRecord-starter.zip y evolWars-main.zip. No sustituye las decisiones de arquitectura ni la configuración de producción.

## Diseño

Un único Compose de desarrollo (compose.dev.yaml) define PostgreSQL, backend, web y orchestrator. Una imagen base común Debian Bookworm instala las utilidades transversales y la confianza TLS. Cada perfil de VS Code añade sus propias Dev Container Features, conserva el mismo checkout y dispone de volúmenes separados para VS Code Server y cachés. No se monta el socket Docker ni se ejecutan migraciones, instalaciones npm/Maven de aplicación o servidores automáticamente.

| Perfil       | Features adicionales a las comunes | Arranque                        |
| ------------ | ---------------------------------- | ------------------------------- |
| backend      | Java 21 (Microsoft JDK), Maven     | backend + db local              |
| web          | Node.js 22 + npm incluido por Node | web                             |
| orchestrator | Java 21, Maven y Node.js 22        | orchestrator; sin base de datos |

Todos incluyen common-utils, GitHub CLI, Git/SSH, Python, jq, ripgrep, ShellCheck, FFmpeg, MediaInfo, psql, Bubblewrap y extensiones comunes. Se mantiene la versión mayor de Java y Node del starter; las versiones menores y Features se resuelven durante la construcción. No se incluye Android SDK, emuladores o inferencia; su incorporación depende de los requisitos posteriores. Los lockfiles de Features los genera la herramienta Dev Containers cuando procede: no inventar versiones ni digests.

## 1. Integración en el checkout

- Copia los archivos del ZIP conservando rutas ocultas; compara antes con los existentes en tu rama. Este paquete sustituye los tres devcontainer.json, compose.dev.yaml, la guía y script de orquestación anteriores; el resto son archivos nuevos. No contiene archivos de autenticación ni código de aplicación.
- El nuevo Dockerfile activo es .devcontainer/common/Dockerfile. Los anteriores .devcontainer/backend/Dockerfile y .devcontainer/orchestrator/Dockerfile dejan de ser referenciados; puedes retirarlos del repositorio después de verificar que no hay referencias a ellos. No los borramos automáticamente.
- compose.orchestrator.yaml es ahora un shim de compatibilidad; no añade ni duplica el servicio. Usa solo compose.dev.yaml en los comandos nuevos.
- Conserva el paquete multiagente anterior. No sustituye .codex/config.toml o .codex/agents del proyecto.
- Usa un checkout local WSL independiente de producción. Revisa cambios, .gitignore y la confianza del repositorio antes de abrirlo con credenciales compartidas.

## 2. WSL and host certificates

Use a normal WSL user with Docker Engine, Compose with BuildKit and `additional_contexts`, VS Code with WSL and Dev Containers, OpenSSL and `flock`. To check the setup before opening VS Code, run these commands from the repository root.

```bash
docker compose version
bash .devcontainer/common/prepare-host.sh
docker compose -f compose.dev.yaml config --services
```

All three profiles run the host script automatically. Run it manually before a standalone Compose build. A Buildx version probe may fail on a host where Compose can still build with BuildKit. Check the first command that actually stops the startup.

The default input is `/usr/local/share/ca-certificates` in WSL. To select a different source, set `MOVIERECORD_HOST_CA_DIR` to an existing absolute directory in the WSL environment used by VS Code. Only put approved public CAs there. An empty directory selects no extra CAs. Verify the fingerprint with the issuer before adding a CA.

- The script scans for individual PEM `.crt` files recursively and ignores other extensions. The default WSL directory may contain retired roots or leaf certificates. The script skips certificates that fail validity or CA checks there and reports a count. An explicit `MOVIERECORD_HOST_CA_DIR` stops on the same errors. In either mode, unreadable directories, malformed certificates, private keys in a `.crt`, bundles and `.crt` symlinks stop startup.
- Validation finishes before the script refreshes `$HOME/.cache/movierecord/devcontainer-ca/public`. The export contains one OpenSSL-normalized certificate per SHA-256 fingerprint. Removing a CA from the source retires its exported copy on the next successful run. Keep the same source across concurrent windows because the export is shared by the WSL user.
- Only this export reaches Docker as the `host_ca` build context and the read-only runtime mount. This keeps unrelated files out of both, even when the WSL source directory is mixed. Compose sets `read_only: true` directly because the CLI dropped the read-only flag when translating the previous JSON mount. The hooks leave the WSL trust store unchanged. Rebuild existing profiles after changing their mounts or trusted CAs.

### TLS errors while resolving Features

The Dev Containers CLI contacts GHCR before container environment variables take effect. If the WSL system already trusts your network's CA and the CLI reports `unable to get local issuer certificate`, start a fresh VS Code session from WSL with the system bundle available to Node.

```bash
export NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt
code .
```

Check that the WSL process launching the CLI inherits the variable. Image and Dockerfile frontend downloads also depend on the daemon and builder's own trust settings. Keep TLS verification enabled.

## 3. Abrir el perfil

Desde la raíz WSL ejecuta `code .`, usa Ctrl+Shift+P, **Dev Containers: Reopen in Container**, y elige MovieRecord orchestrator, backend o web. Para cambios de configuración, utiliza **Dev Containers: Rebuild Container**. Para pasar de un perfil a otro, abre una nueva ventana WSL de la raíz y selecciona otro perfil.

La construcción base importa la CA antes de apt y de la instalación de Features. El mount de CA en runtime es de solo lectura y en cada arranque postStartCommand vuelve a generar los certificados gestionados y el bundle del sistema. Con Java, copia el cacerts original del JDK y agrega los CA aprobados a un truststore privado del usuario del contenedor, sin editar el JDK. waitFor evita continuar antes de acabar el hook. Los parámetros Java hacen referencia a ese truststore y a la contraseña convencional changeit (no es un secreto; solo contiene certificados públicos). La sincronización no modifica los certificados de WSL.

Las variables comunes apuntan al bundle del sistema: CODEX_CA_CERTIFICATE, SSL_CERT_FILE, NODE_EXTRA_CA_CERTS, REQUESTS_CA_BUNDLE, CURL_CA_BUNDLE y GIT_SSL_CAINFO. El entorno de Java del proceso de VS Code/terminal añade JAVA_TOOL_OPTIONS. Así Codex, TLS/WebSocket, Git HTTPS, curl, Node/npm y Python usan la confianza común. Maven y Java usan el truststore específico. Las aplicaciones ejecutadas manualmente fuera del entorno remoto de VS Code (p. ej. docker compose exec) no heredan automáticamente remoteEnv; comprueba el entorno antes de lanzar Java o Codex por ese método.

Si incorporas o retiras una CA de la fuente, reconstruye los perfiles para actualizar también la fase de build/Features. El runtime reemplaza únicamente el subdirectorio gestionado por MovieRecord y conserva el conjunto normal de CAs del sistema. No distribuyas las imágenes de desarrollo con certificados corporativos a terceros.

## 4. Credenciales y mounts

| Elemento       | Origen                            | Destino o método                    | Política                         |
| -------------- | --------------------------------- | ----------------------------------- | -------------------------------- |
| Workspace      | Checkout WSL                      | /workspaces/MovieRecord             | Bind compartido                  |
| Codex          | HOME/.codex del usuario WSL       | /home/vscode/.codex                 | Bind RW, mismo CODEX_HOME        |
| CA             | Validated public CA export        | /tmp/host-ca-certificates           | Bind RO                          |
| SSH Git        | Agente SSH del host               | SSH_AUTH_SOCK reenviado por VS Code | No copia las claves privadas     |
| Git HTTPS      | Credential helper de VS Code/host | Integración nativa                  | Sin secret en Compose            |
| VS Code Server | Volúmenes Docker                  | /home/vscode/.vscode-server         | Uno por perfil                   |
| Maven          | Volúmenes Docker                  | /home/vscode/.m2/repository         | Backend y orchestrator separados |
| npm            | Volúmenes Docker                  | /home/vscode/.npm                   | Web y orchestrator separados     |

### Codex

El HOME de usuario (no el .codex del repositorio) se comparte para poder usar el login persistente, config y sesiones. Si Codex almacena las credenciales en el keyring de WSL/Windows en vez de auth.json, el bind por sí solo no comparte dicho keyring; autentícate dentro del contenedor según el método permitido por tus políticas. No fuerces file si tu organización exige keyring. El perfil puede mostrar el estado de autenticación sin leer ni imprimir tokens. Si la CLI está instalada, `codex login status` comprueba el método; la CLI no se instala automáticamente, la extensión oficial sí está declarada.

No abrir varias sesiones de login/logout simultáneamente sobre el mismo directorio. El montaje RW permite refresco de tokens pero también expone estado y credenciales al código ejecutado en el contenedor. Úsalo solo en tu repositorio de confianza, con los permisos mínimos y sin datos privados dentro del workspace. Si tu configuración global contiene rutas absolutas WSL que no existen en el contenedor, revísalas sin sobrescribir el config global. Si usas un CODEX_HOME distinto en WSL, modifica el origen de los tres mounts coherentemente. Para aislamiento adicional opta por un Codex home separado de desarrollo; no se ha impuesto porque has pedido compartirlo.

### SSH

VS Code Dev Containers reenvía automáticamente el agente SSH del host cuando está disponible. Antes de abrir el contenedor, verifica en WSL:

```bash
ssh-add -l
```

Si no tienes un agente iniciado, puedes iniciar uno con `eval "$(ssh-agent -s)"` y añadir la clave concreta que corresponda a tu GitHub con `ssh-add RUTA_DE_TU_CLAVE`. No pases la clave por ChatGPT ni la añadas a Git. Dentro del contenedor, ejecuta de nuevo `ssh-add -l`; el preflight comprueba el agente sin imprimir identificadores. Si falta known_hosts, comprueba la huella oficial de GitHub/servidor y acepta solo la correcta; no desactives StrictHostKeyChecking.

Si necesitas literalmente compartir ~/.ssh (por ejemplo aliases o configuración de hosts), revisa primero si basta compartir config y known_hosts. Como opción explícita, puedes añadir en mounts de **los tres** devcontainer.json:

```text
source=${localEnv:HOME}/.ssh,target=/home/vscode/.ssh,type=bind,readonly
```

No es el valor por defecto: incluso en solo lectura cualquier proceso con acceso puede leer una clave privada sin cifrar. El agente reenviado también puede firmar operaciones en tu nombre: limita las claves cargadas, no lo uses en repositorios no confiables y desactívalo si no es necesario. El archivo known_hosts no podrá escribirse con el montaje RO. Evita cambiar permisos/propietario de un bind del host desde el contenedor.

## 5. Puertos

| Puerto  | Backend | Web          | Orchestrator | Uso                                                                                                 |
| ------- | ------- | ------------ | ------------ | --------------------------------------------------------------------------------------------------- |
| 1455    | Sí      | Sí           | Sí           | Codex OAuth, puerto localhost documentado                                                           |
| 1457    | Sí      | Sí           | Sí           | Compatibilidad con la configuración previa de evolWars; no se ha confirmado que Codex actual lo use |
| 8080    | Local   | backend:8080 | Local        | API Java                                                                                            |
| 4200    | Manual  | Local        | Local        | Angular                                                                                             |
| 4173    | Manual  | Local        | Local        | Demo TV                                                                                             |
| 5005    | Local   | Manual       | Local        | JDWP opcional                                                                                       |
| db:5432 | Sí      | Manual       | Sí           | PostgreSQL de desarrollo, si está levantado                                                         |

Son reglas de forwarding de VS Code, no publicaciones al host Docker y no prueban que exista un servidor. 1455/1457 requieren el mismo puerto local; los demás pueden usar otro si ya están ocupados. No hagas público un callback OAuth ni bases de datos. Si tienes varias ventanas abiertas, evita dos forwards OAuth del mismo puerto; cierra el forward de otra ventana antes de autenticar. Configura los forwards adicionales de otros servicios en Ports solo cuando existan. Un forward hacia un servicio aún no arrancado puede mostrar aviso; es esperable.

Para levantar la base local cuando la necesites (no durante la auditoría inicial):

```bash
# En el host WSL, no dentro del contenedor.
docker compose -f compose.dev.yaml up -d db
```

Verifica el mismo proyecto Compose en VS Code y WSL (nombre original movierecord-dev), y usa db:5432 entre servicios. Para detener únicamente un perfil usa `docker compose -f compose.dev.yaml stop orchestrator` (o backend/web). shutdownAction none evita cerrar otros perfiles porque comparten proyecto. No uses down -v. Docker Compose por sí solo no ejecuta las Features: abre cada perfil desde Dev Containers para construir su herramienta Java/Node y su entorno de VS Code. No levantar todos los servicios desde el README antiguo con --build esperando que estén instalados los lenguajes.

## 6. Validación

Dentro del devcontainer recién construido:

```bash
bash scripts/check-devcontainer.sh orchestrator
bash scripts/test-devcontainer-ca.sh
```

Repite con backend o web en el perfil correspondiente. El primer script comprueba entorno, UID, mounts, certificados, truststore Java, parámetros TLS comunes, SSH, Git, tools, coherencia de los perfiles y agentes. SSH sin claves es una advertencia, no un fallo de la auditoría. El segundo genera CA sintéticas temporales y verifica las rutas de aceptación/rechazo sin alterar el trust store real. Para comprobar conexiones TLS de forma explícita (sin tokens), añade `--network` al preflight. Una respuesta HTTP no prueba autenticación, ni la disponibilidad de streaming WebSocket.

Si el preflight pasa, abre Codex en la misma ventana con sesión nueva y permisos efectivos de solo lectura. Solicita invocación real de architect, security, reviewer y qa, tareas independientes, espera y síntesis con evidencias. No instales dependencias ni arranques producción. Comprueba los hilos reales y el estado Git. Si falla el sandbox interno, vuelve a VS Code en WSL para la auditoría: la configuración no replica seccomp=unconfined ni docker-outside-of-docker de evolWars por el riesgo sobre los mounts y credenciales. No uses modo sin sandbox como solución automática.

Para compilar/probar después de la auditoría, autoriza las escrituras necesarias, usa los comandos versionados del repositorio y ejecuta npm ci cuando proceda. No hay aplicación completa en el starter; nada de este paquete significa que Maven/Angular o la TV ya sean ejecutables. En reinicios de contenedores, evita modificar el mismo node_modules o archivos de trabajo simultáneamente desde varias ventanas. Si un volumen persistente con UID antiguo da problemas, revisa su propietario y repara solo ese volumen de caché, nunca el HOME o .codex del host por recursión.

## 7. Fuentes y estado

- [VS Code — Git credentials and SSH agent](https://code.visualstudio.com/remote/advancedcontainers/sharing-git-credentials)
- [VS Code — Create a Dev Container](https://code.visualstudio.com/docs/devcontainers/create-dev-container)
- [Dev Containers — spec and lifecycle](https://github.com/devcontainers/spec/blob/main/docs/specs/devcontainerjson-reference.md)
- [Features — Java](https://github.com/devcontainers/features/tree/main/src/java), [Node](https://github.com/devcontainers/features/tree/main/src/node), [Common Utilities](https://github.com/devcontainers/features/tree/main/src/common-utils)
- [Docker Compose build contexts](https://docs.docker.com/reference/compose-file/build/#additional_contexts)
- [Codex — Login and custom CA](https://learn.chatgpt.com/docs/auth)
- [Codex — Approvals and security](https://learn.chatgpt.com/docs/agent-approvals-security)

Run `bash scripts/test-devcontainer-ca.sh` as a regular user to exercise the WSL hook with a temporary home and synthetic certificates. Run it in a Java profile to include the isolated Java truststore test. Check the actual mount with `findmnt -no OPTIONS -M /tmp/host-ca-certificates` inside the container. The options must include `ro`. Verify editor attachment, SSH, OAuth and port forwarding separately.
