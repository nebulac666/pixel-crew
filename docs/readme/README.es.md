<!-- Modified 2026 by nebulac666 for Pixel Crew. Based on OfficeCrew by musenli (Apache-2.0); see NOTICE and docs/MODIFICATIONS.md. -->

<p align="center">
  <img src="../../client/public/assets/brand/logo-mark@4x.png" width="104" alt="Logo de Pixel Crew: un pequeño edificio en pixel art" />
</p>

<h1 align="center">Pixel Crew</h1>

<p align="center">
  <strong>Tus agentes de IA no deberían esconderse en terminales.</strong><br />
  Reúne a <b>WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work y DeepSeek</b> en una sola oficina pixelada en vivo —<br />
  ve quién está programando, quién espera tu decisión, quién lanzó subagentes y quién holgazaneó hoy.
</p>

<p align="center">
  <a href="../../README.md">简体中文</a> · <a href="README.en.md">English</a> · <a href="README.pt-BR.md">Português</a> · <b>Español</b> · <a href="README.fr.md">Français</a>
</p>

<p align="center">
  <img alt="Node.js 22.15+" src="https://img.shields.io/badge/node-%E2%89%A522.15-5fa04e?logo=node.js&logoColor=white" />
  <img alt="Cero dependencias de runtime" src="https://img.shields.io/badge/dependencias%20de%20runtime-0-f08a3c" />
  <img alt="Siete herramientas unificadas" src="https://img.shields.io/badge/unificado-7%20herramientas-8e44ad" />
  <img alt="Licencia Apache-2.0" src="https://img.shields.io/badge/license-Apache--2.0-blue" />
</p>

<p align="center">
  <img src="../screenshots/overview.png" width="860" alt="Vista general de la oficina Pixel Crew: marca PixelCrew en la barra superior, lista de proyectos y agentes a la izquierda, salas asignadas a proyectos reales con personajes escribiendo, esperando y descansando" />
</p>

<p align="center">
  <img src="../screenshots/office.gif" width="860" alt="Animación de la oficina Pixel Crew: personajes escribiendo en sus escritorios, subagentes con etiqueta SUB y globos con llamadas a herramientas en tiempo real" />
</p>

---

## Por qué Pixel Crew

Cuando usas a la vez WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work y DeepSeek, delegas subtareas y te apartas diez minutos — **quién terminó, quién se atascó, quién espera tu respuesta y adónde fueron los tokens de ayer** obligaba a revisar terminales y bases de datos.

Pixel Crew lee únicamente los archivos locales de sesión que esas herramientas ya escriben y los convierte en un **panel en vivo con sentido espacial**: cada proyecto real es una sala, cada sesión es un personaje con nombre que escribe, levanta la mano y descansa. Sin plugins, sin modificar sesiones, **escuchando por defecto solo en `127.0.0.1`**.

## Empieza en 60 segundos

**Requisitos**: Node.js ≥ 22.15 (`node:sqlite` integrado), macOS / Linux / Windows y haber usado localmente al menos una de las herramientas anteriores.

```bash
git clone https://github.com/nebulac666/pixel-crew.git
cd pixel-crew
npm install
npm run build
./start-clean.sh
```

Abre **<http://127.0.0.1:8181>**.

- `./start-clean.sh` limpia las variables temporales inyectadas por el sandbox, ideal para iniciarlo desde herramientas de IA con sandbox; para dejar el servicio desacoplado del terminal, lánzalo con doble fork + setsid. `npm start` también funciona.
- Docker: `npm run docker:up` (monta solo los directorios detectados, en solo lectura).
- ¿Aún no tienes sesiones reales? `OFFICECREW_DEMO=1 npm run dev` muestra datos simulados.

## Lo que ves

- **Siete herramientas, una misma regla** — WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work y DeepSeek comparten ventana de 30 días, nombres, salas, máquina de estados, sincronización en vivo y calendario de historial
- **Cuenta de tokens que cuadra** — suma por solicitud de `input + output + cache_read_input + cache_creation_input` (incluida la caché), agrupada por día local en 30 días / 7 días / hoy
- **La sala suma el proyecto real** — el uso de la sala agrega **todas las sesiones históricas** del `cwd`, incluidas las borradas o archivadas; el detalle separa "propio" y "subagentes"
- **Ranking diario y vagos** — cuatro clasificaciones (tokens históricos, tiempo histórico, tokens de hoy, tiempo de hoy) + "vagos de hoy", con medallas para los tres primeros
- **Realmente en vivo** — DB watch de 200 ms + file watch + actualización de uso cada 5 minutos; crear / borrar / archivar / renombrar / mover se sincroniza al instante, sin personajes fantasma
- **Sin estimaciones** — las fuentes sin tokens legibles se quedan en 0; la interfaz viene en Español, English, 简体中文, Português y Français con 3142/3142 claves verificadas por pruebas

## Definiciones de datos, sin ambigüedad

| Métrica | Definición |
|---|---|
| `token` | Por solicitud: `input + output + cache_read_input + cache_creation_input`, deduplicado por `message.id` |
| Tiempo de trabajo | Actividades reales adyacentes ≤ 30 min forman un bloque, sumados entre bloques; mostrado junto a tokens como "histórico Xm · hoy Ym" |
| Inicio de inactividad | Desde el **fin del último trabajo** (`lastWorkEndAt`), no desde la creación de la sesión; esperar a compañeros sigue contando como trabajo |
| Consumo de créditos | De `session_usage.credit_json` por hora de solicitud en días locales, mostrado en la barra superior |
| Asignación de sala | Coincidencia de ruta más larga en `cwd` / `space_id` / `project_roots`; mover la sesión mueve al personaje al instante |
| Cadencia | 200 ms DB watch / file watch para sesiones; uso cada 5 minutos con "actualizado hace" arriba a la derecha |
| Desconocido es 0 | Fuentes sin tokens legibles se quedan en 0 — nunca estimados |

## Herramientas soportadas y límites reales

| Herramienta | Entrada y sincronización | Uso e historial |
|---|---|---|
| **WorkBuddy** | `workbuddy.db` + salas de espacio + nombres de automatización, sesiones de 30 días | Tokens por solicitud, créditos, máquina de estados real, subagentes, terminal solo lectura |
| **Codex** | rollouts de `~/.codex` + mayor coincidencia en `project_roots` | Tokens por solicitud (incluye caché), atribución padre/hijo, tiempo de trabajo, ranking |
| **Claude Code** | `~/.claude/projects` + títulos personalizados, sesiones de 30 días | Tokens por solicitud (incluye caché), solicitudes de permiso, subagentes, terminal solo lectura |
| **Cursor** | `~/.cursor/projects/<slug>/agent-transcripts` | Tokens y tiempo de trabajo por solicitud mediante JSONL |
| **TRAE CN** | sesiones y registros de workspace en `~/.trae-cn` | `session_memory` + command-execution + hooks; transcripciones cifradas se quedan en 0, sin estimar |
| **Doubao Work** | directorios de sesión en `Application Support/DoubaoWork` | `trajectory.jsonl`: tokens y tiempo de trabajo por solicitud |
| **DeepSeek** | directorios de sesión en `~/.dsh` (zstd) | `session.v4.jsonl.zstd`: tokens y tiempo de trabajo por solicitud |

> También se incluyen directorios CLI independientes fuera de esas siete herramientas (como `~/.workbuddy-cli`, `~/.trae-cli`, `~/.doubao-cli`) cuando son distintos, para no duplicar sesiones.
>
> **Límites honestos**: Cursor, TRAE CN, Doubao Work y DeepSeek son de solo lectura — sin mensajes bidireccionales, aprobación de permisos, estados finos de waiting-shell ni personajes propios para subagentes; las transcripciones de TRAE CN están cifradas y los tokens quedan en 0; el consumo de créditos solo existe para WorkBuddy.

## Más funciones

- **Clic en personaje / sala**: llamadas a herramientas, conversación, detalle de uso (propio / subagentes), hora de inicio
- **Ranking diario**: cuatro listas + vagos de hoy, medallas para el top 3, clic directo al detalle
- **Enviar mensajes / aprobar permisos**: solo en loopback; Codex usa `codex queue`, Claude Code con `npm run mod:install`
- **Temas y replay**: temas estacionales, día/noche y timelapse del día
- **Idioma de la interfaz**: Español / English / 简体中文 / Português / Français en Ajustes

## Privacidad y seguridad

- **Solo hechos locales**: archivos de sesión y bases locales; sin leer credenciales, sin subir nada
- **Aislado por defecto**: exponer el puerto desactiva automáticamente terminal, aprobaciones y mensajes
- **Redacción antes de renderizar**: tokens, claves, JWT y contraseñas en URLs se convierten en `***` antes de llegar al navegador
- **World apagado por defecto**: ningún byte sale sin `OFFICECREW_WORLD=1` y `OFFICECREW_WORLD_URL`

## Configuración rápida

Todas las variables usan el prefijo `OFFICECREW_` y pueden ir en `.env`:

| Variable | Valor por defecto | Función |
|---|---|---|
| `OFFICECREW_PORT` / `OFFICECREW_HOST` | `8181` / `127.0.0.1` | Puerto y dirección |
| `OFFICECREW_DATA_DIR` | `~/.officecrew` | Datos propios (nombres, replay, estadísticas diarias) |
| `OFFICECREW_WORKBUDDY_DAYS` / `*_DAYS` | `30` | Ventana de historial por herramienta |
| `OFFICECREW_CLAUDE_DIRS` / `OFFICECREW_CODEX_DIRS` | automático | Directorios de cuenta separados por coma |
| `OFFICECREW_WORKBUDDY_DIR` | `~/.workbuddy` | Raíz de datos de WorkBuddy |
| `OFFICECREW_TRAE_DIR` | según plataforma | Raíz de datos de TRAE CN |
| `OFFICECREW_DOUBAO_DIR` | según plataforma | Raíz de datos de Doubao Work |
| `OFFICECREW_DEEPSEEK_DIR` | según plataforma | Raíz de datos de DeepSeek |
| `OFFICECREW_CURSOR_DIR` | según plataforma | Raíz de datos de Cursor |
| `OFFICECREW_LANG` | sigue el sistema | `zh-CN` / `en` / `pt-BR` / `es` / `fr` |
| `OFFICECREW_TERMINAL` | `1` (solo localhost) | `0` desactiva terminal y mensajes |
| `OFFICECREW_WORLD` | `0` | `1` activa World (requiere `OFFICECREW_WORLD_URL`) |

Opciones históricas archivadas en el [repositorio original de OfficeCrew](https://github.com/musenli-agent/officecrew).

## Desarrollo y verificación

```bash
npm run verify     # typecheck + i18n:check + brand:check + test + build
npm test           # 2103 aprobados, 198 archivos, 0 fallos
npm run i18n:check # 3142/3142 claves en en / es / fr / pt-BR
npm run build      # compila dist/
```

Servidor `server/` (módulos nativos de Node, cero dependencias de runtime), cliente `client/`, protocolo `shared/`. `npm run brand:check` evita regresiones de marca, incluido el logotipo pixelado de la barra superior y los recursos gráficos.

## Créditos y licencia

**Pixel Crew se apoya en hombros de gigantes.** Este es un fork independiente modificado de [OfficeCrew](https://github.com/musenli-agent/officecrew), de musenli (Apache-2.0), derivado a su vez de [Habblaud](https://github.com/marmottajr/habblaud), de Márcio Junior (MIT). El proyecto original creó la oficina pixelada, la simulación social, el terminal y la estructura multiherramienta; Pixel Crew reescribe **WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work y DeepSeek** en una capa unificada de entrada, uso y sincronización en vivo, y añade history providers y rankings diarios para las siete.

- Se conservan íntegros `LICENSE` (Apache-2.0), `NOTICE` y `licenses/` (xterm.js, Pixelify Sans)
- Cada archivo modificado lleva el aviso `Modified 2026 by nebulac666 for Pixel Crew`; lista completa en [MODIFICATIONS.md](../MODIFICATIONS.md)
- Se mantienen identificadores internos (`officecrew`, `OFFICECREW_*`, nombre del servicio Docker) por compatibilidad; Pixel Crew es un proyecto independiente, sin vínculo con los autores originales

<p align="center">
  <sub>Built for people who want to see what their agents are actually doing.</sub>
</p>
