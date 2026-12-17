# Configuración multiagente de MovieRecord en VS Code

## Qué instala este paquete

Configuración nativa del repositorio, no un servicio externo ni un framework de orquestación. El agente principal lee AGENTS.md y decide qué especialistas invocar. Se conservan los nombres originales architect, analyst, backend, web, tv y reviewer; se incorporan database, ux-ui, security, qa, devops, documentation y standards. Los nombres provienen de la propiedad name del TOML. Los modelos y el esfuerzo de razonamiento se heredan de la sesión principal por defecto. No hay identificadores de modelo fijados ni credenciales.

Los cuatro hilos simultáneos de subagentes (excluido el principal) son un presupuesto inicial propuesto, no un límite impuesto por el producto ni una estimación de rendimiento. El uso de subagentes aumenta el consumo y no garantiza acelerar tareas dependientes.

## Incorporación al GitHub existente

Este paquete es una superposición de archivos, no contiene la aplicación ni assets, y tampoco crea un repositorio nuevo. Se basa en MovieRecord-starter.zip entregado anteriormente; no se ha consultado tu rama actual de GitHub.

1. Extrae el ZIP en una carpeta temporal **fuera** de MovieRecord. Comprueba que se ven los archivos ocultos: .codex.
2. En la terminal de WSL de VS Code entra en la raíz del checkout. Ejecuta `git status --short` y revisa cambios pendientes. Si el árbol está limpio, crea una rama local de integración, por ejemplo `git switch -c chore/codex-multiagent-governance`.
3. Compara los archivos nuevos con los existentes antes de copiar. Integra AGENTS.md raíz y los de apps/backend, apps/web y apps/android-tv, preservando cambios posteriores de tu rama. Los agentes existentes se sustituyen previa revisión por los perfiles ampliados con el mismo nombre.
4. En .codex/config.toml mezcla la tabla [agents] con cualquier configuración que ya tengas; no dupliques la tabla ni borres MCP, hooks, modelos u otras opciones del proyecto. Si no existe archivo, cópialo.
5. Incorpora las guías y plantillas nuevas de docs/ y scripts/check-codex-agents.py. Si ya hay archivos en esas rutas, revisa y combina. **No sustituyas** docs/decisions.md, docs/register.md, docs/engineering.md, docs/backlog.md, README.md, .gitignore, Compose, CI ni código de aplicación: el paquete no los contiene.
6. Revisa `git status --short`, `git diff` y los contenidos de los ficheros nuevos. Ejecuta `python3 scripts/check-codex-agents.py` desde la raíz con Python 3.11 o superior, si está instalado. Verifica los agentes y las rutas detectadas. Realiza las comprobaciones pertinentes del README original.
7. Una vez revisado, añade explícitamente los archivos de esta entrega al commit y publícalos mediante tu flujo habitual de GitHub. Evita añadir sin revisar otros cambios locales. No hay despliegue.

## Activación en Codex

- Actualiza la extensión oficial de Codex si fuera necesario y abre la raíz MovieRecord en el entorno WSL/VS Code. No abras solamente apps/web.
- Comprueba que el repositorio es de confianza para Codex: la configuración de proyecto solo se carga si el proyecto es confiable. No cambies permisos de forma insegura.
- Abre una conversación nueva tras la integración, porque la cadena de instrucciones se construye al inicio de la sesión. Usa permiso de proyecto acotado y aprobación interactiva según tu cliente.
- No asumas que los permisos de un agente son independientes: los subagentes heredan los controles del principal. El texto de security y reviewer solicita solo lectura, pero no es un aislamiento técnico. Para una auditoría estrictamente de solo lectura elige ese modo efectivo en la sesión principal si está disponible. Mantén fuera de alcance los secretos, media real y producción.
- Cuando no estén disponibles las herramientas multiagente o el cliente no cargue los perfiles, no simules agentes. Revisa versión, confianza, rutas, config y permisos; prueba desde una sesión nueva. La sintaxis está basada en documentación oficial consultada el 16-12-2026; las interfaces y disponibilidad pueden cambiar.

## Prueba de activación (sin modificar archivos)

Copia esta petición en la conversación principal:

> Realiza una auditoría de solo lectura de MovieRecord. Usa los subagentes nativos definidos en .codex/agents: architect para coherencia arquitectónica, security para riesgos de permisos y dispositivos, reviewer para calidad y regresiones, y qa para cobertura y pruebas pendientes. Asígnales tareas independientes en paralelo, espera sus resultados y consolídalos con referencias a archivos. No edites nada, no accedas a producción ni a media real. Si no puedes invocar alguno, dilo; no simules resultados.

Verifica que se crean hilos reales y que aparecen sus resultados en la actividad de Codex (el panel depende de la versión; la CLI documenta /subagents). Comprueba que los nombres coinciden, los encargos son diferentes y la síntesis distingue evidencia de propuestas. Ejecuta git status nuevamente para confirmar que no aparecieron modificaciones. Este experimento valida la integración operativa; el script local solo comprueba estructura y sintaxis.

## Uso normal

Una vez confirmada la activación, basta solicitar el resultado, por ejemplo:

> Quiero que MovieRecord permita vincular televisores mediante código o QR y enviarles una película, respetando lo que ya tenemos. Diseña, implementa y valida la funcionalidad sin desplegar.

AGENTS.md solicita explícitamente delegación para trabajos no triviales. El orquestador debe descubrir requisitos, invocar architect, security y otros especialistas relevantes, acordar contratos, repartir implementación, reunir resultados, ejecutar revisiones y darte un informe. Si hay decisiones materiales o nuevas dependencias debe preguntar. Un cambio trivial no necesita todo el equipo.

Otros ejemplos: "Investiga por qué falla el resume en la TV y añade una prueba de regresión"; "Evalúa recomendaciones inteligentes sin enviar datos privados a terceros"; "Prepara una release para KALSERVER pero no la despliegues". Para pedir delegación explícita: "Usa subagentes nativos siguiendo AGENTS.md".

## Documentación oficial verificada

- [Subagents](https://learn.chatgpt.com/docs/agent-configuration/subagents) — formato standalone TOML, activación por instrucciones, herencia de permisos y configuración.
- [Configuration reference](https://learn.chatgpt.com/docs/config-file/config-reference) — configuración [agents] y límites de hilos.
- [Advanced configuration](https://learn.chatgpt.com/docs/config-file/config-advanced) — capas por proyecto y confianza.
- [AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md) — descubrimiento y prioridad de instrucciones.

La configuración se comprobó estáticamente con el parser TOML de Python y un validador específico del paquete. No se ha ejecutado en tu instalación de VS Code, autenticado contra GitHub ni desplegado MovieRecord. Revisa los pasos de prueba antes de considerar operativa la delegación.

## Resultado de validación de esta entrega

Se simuló la integración sobre una copia de MovieRecord-starter.zip: los diez archivos coincidentes se actualizaron en la copia y el resto de archivos originales se conservaron byte por byte. El validador encuentra 12 perfiles y un presupuesto de 4 subagentes; sin errores ni avisos en la copia integrada. Los diez tests sintéticos existentes (`node --test examples/*.test.mjs`) pasaron. Estos tests no comprueban la activación de Codex ni el backend, Android TV o PostgreSQL reales. El formateo de Prettier quedó sin ejecutar: la versión del lockfile no estaba disponible en caché en este entorno. Ejecuta `pnpm install --frozen-lockfile` y `pnpm run format:check` en tu entorno de desarrollo y revisa cualquier ajuste antes de integrar.
