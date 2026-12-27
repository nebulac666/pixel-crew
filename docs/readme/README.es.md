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

## Índice

- [Por qué Pixel Crew](#por-qué-pixel-crew)
- [Instalación](#instalación)
- [Integraciones opcionales](#integraciones-opcionales)
- [Lo que ves](#lo-que-ves)
- [Interactuar desde la oficina](#interactuar-desde-la-oficina)
- [Definiciones de datos, sin ambigüedad](#definiciones-de-datos-sin-ambigüedad)
- [Herramientas soportadas y límites reales](#herramientas-soportadas-y-límites-reales)
- [Más funciones](#más-funciones)
- [Privacidad y seguridad](#privacidad-y-seguridad)
- [Cómo funciona](#cómo-funciona)
- [Configuración rápida](#configuración-rápida)
- [Desarrollo y verificación](#desarrollo-y-verificación)
- [Solución de problemas](#solución-de-problemas)
- [Créditos y licencia](#créditos-y-licencia)

## Por qué Pixel Crew

Cuando usas a la vez WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work y DeepSeek, delegas subtareas y te apartas diez minutos — **quién terminó, quién se atascó, quién espera tu respuesta y adónde fueron los tokens de ayer** obligaba a revisar terminales y bases de datos.

Pixel Crew lee únicamente los archivos locales de sesión que esas herramientas ya escriben y los convierte en un **panel en vivo con sentido espacial**: cada proyecto real es una sala, cada sesión es un personaje con nombre que escribe, levanta la mano y descansa. Sin plugins, sin modificar sesiones, **escuchando por defecto solo en `127.0.0.1`**.

## Instalación

### Requisitos

- **Node.js >= 22.15** (`node:sqlite` y `zstdCompressSync` integrados; recomendado 22.23.2 de `.nvmrc`)
- macOS / Linux / Windows, con al menos una de las siete herramientas usada localmente
- Cero dependencias de runtime (el servidor solo usa módulos nativos de Node)

### Empieza en 60 segundos

```bash
git clone https://github.com/nebulac666/pixel-crew.git
cd pixel-crew
npm install
npm run build
./start-clean.sh
```

Abre **<http://127.0.0.1:8181>**.

### Formas de iniciar

| Forma | Comando | Cuándo usar |
|---|---|---|
| Entorno con sandbox | `./start-clean.sh` | Limpia `NODE_OPTIONS` y credenciales temporarias del sandbox para acceso real a archivos |
| Inicio normal | `npm start` | Ya compilado, sin inyección de sandbox |
| Desarrollo | `npm run dev` | Reinicia al cambiar el código |
| Modo demostración | `OFFICECREW_DEMO=1 npm run dev` | Vista previa con sesiones simuladas si aún no hay sesiones reales |
| Docker | `npm run docker:up` | Monta solo los directorios detectados, en solo lectura; `npm run docker:down` detiene, `npm run docker:logs` muestra logs |
| Escritorio (experimental) | `npm run electron:dev` | Wrapper Electron; comandos de empaquetado en `package.json` |

Para dejar el servicio **desacoplado del terminal** dentro de una herramienta de IA con sandbox, envuelve `start-clean.sh` con un doble fork + setsid externo; el script solo limpia el entorno y hace `exec`.

### Actualizar y desinstalar

```bash
git pull
npm install
npm run build
# Reinicia el servicio; los datos en ~/.officecrew se conservan
```

Ajustes > Acerca de comprueba nuevas versiones cada 6 horas (`OFFICECREW_UPDATE_CHECK=0` lo desactiva). Para desinstalar, detén el servicio, ejecuta los comandos `mod:uninstall` / `hooks:uninstall` / `usage:uninstall` / `codex:uninstall` que hayas usado y borra el directorio del proyecto. `~/.officecrew` guarda nombres, timelapse y estadísticas diarias; bórralo solo si quieres eliminar esos datos.

## Integraciones opcionales

Las siete herramientas funcionan sin instalar nada. Estos complementos son opcionales y solo escriben archivos locales:

| Comando | Función |
|---|---|
| `npm run mod:install` | Instala el plugin Pixel Crew en las cuentas Claude Code (avisos de uso, `/officecrew`, aprobación de permisos y mensajes); `mod:status`, `mod:uninstall` |
| `npm run usage:install` | Conecta statusline para capturar uso de 5 horas y semanal en tiempo real; `usage:status`, `usage:uninstall` |
| `npm run hooks:install` | Instala hooks PermissionRequest y notificaciones para aprobar/denegar desde la oficina; `hooks:status`, `hooks:uninstall` |
| `npm run codex:install` | Instala la integración Codex; `npm run codex:bridge` hace puente de mensajes en Docker (`codex queue`); `codex:status`, `codex:uninstall` |
| `npm run remote:setup` | Configura un segundo puerto con login y HTTPS para acceder desde el móvil en la LAN; `npm run remote:mdns` anuncia la dirección |

## Lo que ves

- **Siete herramientas, una misma regla** — WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work y DeepSeek comparten ventana de 30 días, nombres, salas, máquina de estados, sincronización en vivo y calendario de historial
- **Estados de los personajes** — escribiendo (ejecutando herramientas), esperando aprobación (mano levantada), esperando compañeros, inactivo (sala de descanso), desconectado; globos muestran la herramienta actual y el motivo de espera, subagentes con etiqueta `SUB`
- **Salas y escritorios** — cada `cwd` / espacio real es una sala; arrastra una sesión a otro proyecto y el personaje se mueve al instante; renombrar, borrar y archivar se sincronizan sin personajes fantasma
- **Cuenta de tokens que cuadra** — suma por solicitud de `input + output + cache_read_input + cache_creation_input` (incluida la caché), agrupada por día local en 30 días / 7 días / hoy
- **La sala suma el proyecto real** — el uso de la sala agrega **todas las sesiones históricas** del `cwd`, incluidas las borradas o archivadas; el detalle separa "propio" y "subagentes"
- **Ranking diario y vagos** — tokens históricos, tiempo histórico, tokens de hoy, tiempo de hoy + "vagos de hoy", con medallas para los tres primeros y clic directo al detalle
- **Temas, día/noche y timelapse** — temas estacionales, iluminación diurna y nocturna, grabación del timelapse del día (`OFFICECREW_TIMELINE=0` lo desactiva); efectos de sonido opcionales
- **GitHub en la oficina** — lee eventos locales de GitHub y muestra PRs fusionados o CI fallido en banderines y avisos de escritorio
- **Realmente en vivo** — DB watch de 200 ms + file watch + consulta de uso cada 5 minutos; crear / borrar / archivar / renombrar / mover se sincroniza al instante
- **Sin estimaciones** — las fuentes sin tokens legibles se quedan en 0; la interfaz viene en Español, English, 简体中文, Português y Français con 3142/3142 claves verificadas por pruebas

## Interactuar desde la oficina

Toda capacidad que **actúa sobre sesiones** (terminal, mensajes, aprobación de permisos, editor de personaje, terminal interactivo) solo se activa cuando el servidor escucha en `127.0.0.1` y `OFFICECREW_TERMINAL` no está desactivado. Exponer el puerto a la red las desactiva todas sin posibilidad de forzarlas.

- **Clic en personaje / sala** — llamadas a herramientas, conversación, detalle de uso (propio / subagentes), hora de inicio
- **Terminal de solo lectura** — consulta transcripciones de WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work y DeepSeek; los secretos en comandos se redactan antes de llegar al navegador
- **Enviar mensajes / aprobar permisos** — solo en loopback; Codex usa `codex queue`, Claude Code con `npm run mod:install` o `hooks:install`; `OFFICECREW_MENSAGENS=0` desactiva solo los mensajes
- **Terminal interactivo (desactivado por defecto)** — `OFFICECREW_PTY=1` permite asumir, crear y cerrar sesiones Claude Code (solo local, fuera de Docker); `OFFICECREW_CLAUDE_BIN` elige el ejecutable
- **Editar personaje** — nombre visible, letra, color, rasgos y frase típica, guardados en `~/.officecrew/names.json`
- **Dictado** — el cuadro de entrada admite voz a texto (requiere Whisper / ffmpeg local; configura `OFFICECREW_WHISPER_BIN`, `OFFICECREW_FFMPEG_BIN` si hace falta)
- **Idioma de la interfaz** — Español / English / 简体中文 / Português / Français en Ajustes

## Definiciones de datos, sin ambigüedad

| Métrica | Definición |
|---|---|
| `token` | Suma de `input + output + cache_read_input + cache_creation_input` por solicitud, deduplicada por `message.id` |
| Tiempo de trabajo | Actividades reales adyacentes con intervalo <= 30 min forman un bloque, sumados entre bloques; mostrado como "histórico X min · hoy Y min" |
| Inicio de inactividad | Desde el **fin del último trabajo** (`lastWorkEndAt`), no desde la creación de la sesión; esperar a compañeros sigue contando como trabajo |
| Consumo de créditos | De `session_usage.credit_json` por hora de solicitud en días locales, mostrado en la barra superior (por ahora solo WorkBuddy) |
| Asignación de sala | Coincidencia de ruta más larga en `cwd` / `space_id` / `project_roots`; arrastrar la sesión mueve al personaje al instante |
| Cadencia | 200 ms DB watch / file watch para sesiones; uso cada 5 minutos con "actualizado hace" arriba a la derecha |
| Uso del plan | Ventanas de 5 horas y semanales de Claude Code desde statusline o caché, marcadas como obsoletas tras 30 min; nunca inventadas como 0% |
| Desconocido es 0 | Fuentes sin tokens legibles se quedan en 0 — nunca estimados |

## Herramientas soportadas y límites reales

| Herramienta | Entrada y sincronización | Uso e historial |
|---|---|---|
| **WorkBuddy** | `workbuddy.db` + salas de espacio + nombres de automatización, sesiones de 30 días | Tokens por solicitud, créditos, máquina de estados real, subagentes, terminal solo lectura |
| **Codex** | rollouts de `~/.codex` + mayor coincidencia en `project_roots` | Tokens por solicitud (incluye caché), unión padre/hijo, tiempo de trabajo, uso y rankings |
| **Claude Code** | `~/.claude/projects` + títulos personalizados, sesiones de 30 días | Tokens por solicitud (incluye caché), solicitudes de permiso, subagentes, terminal solo lectura |
| **Cursor** | `~/.cursor/projects/<slug>/agent-transcripts` | Tokens y tiempo de trabajo por solicitud mediante JSONL |
| **TRAE CN** | sesiones y registros de workspace en `~/.trae-cn` | `session_memory` + command-execution + hooks; transcripciones cifradas se quedan en 0, sin estimar |
| **Doubao Work** | directorios de sesión en `Application Support/DoubaoWork` | `trajectory.jsonl`: tokens y tiempo de trabajo por solicitud |
| **DeepSeek** | directorios de sesión en `~/.dsh` (descompresión zstd) | `session.v4.jsonl.zstd`: tokens y tiempo de trabajo por solicitud |

> También se incluyen directorios CLI independientes fuera de esas siete herramientas (como `~/.workbuddy-cli`, `~/.trae-cli`, `~/.doubao-cli`) cuando son distintos, para no duplicar sesiones.
>
> **Límites honestos**: Cursor, TRAE CN, Doubao Work y DeepSeek son de solo lectura — sin mensajes bidireccionales, aprobación de permisos, estados finos de waiting-shell ni personajes propios para subagentes; las transcripciones de TRAE CN están cifradas y los tokens quedan en 0; el consumo de créditos solo existe para WorkBuddy.

## Más funciones

- **Calendario de historial** — consulta por fecha de los últimos 7 / 30 / 90 días o rango personalizado; índice y entregables compartidos entre las siete herramientas
- **Ranking diario** — cuatro listas + vagos de hoy, medallas para el top 3, clic directo al detalle
- **Temas y replay** — temas estacionales, día/noche y reproducción del timelapse del día
- **Ajustes > Mostrar oficina y agentes** — oculta salas o personajes concretos (visual, barra lateral, actividad y contadores juntos, sin alterar estadísticas locales)
- **Ajustes > Carpetas de herramientas** — rutas reales con insignia "Encontrado"; también se puede sobrescribir en `~/.officecrew/paths.json`
- **Redacción antes de mostrar** — tokens, claves, JWT y contraseñas de URL en comandos se sustituyen por `***`

## Privacidad y seguridad

- **Solo hechos locales** — lee únicamente archivos de sesión y bases locales; **sin leer credenciales, sin subir nada**
- **Aislado por defecto** — exponer el puerto desactiva automáticamente terminal, aprobaciones y mensajes
- **Redacción antes de mostrar** — tokens, claves, JWT y contraseñas de URL se convierten en `***` antes de llegar al navegador
- **Validación de Host / Origin** — acepta solo `localhost`, `*.localhost`, IPs y nombres listados explícitamente en `OFFICECREW_ALLOWED_HOSTS`
- **Acceso remoto opcional** — un segundo puerto con login y HTTPS existe solo tras ejecutar `npm run remote:setup`; alcance controlado por `OFFICECREW_REMOTE_ALLOW`
- **World apagado por defecto** — sin `OFFICECREW_WORLD=1` y `OFFICECREW_WORLD_URL`, ningún byte sale de la máquina; la lista exacta de lo que puede salir está en `docs/world/privacidade.md`

## Cómo funciona

```text
Archivos / bases locales de sesión (solo lectura)
  ├─ WorkBuddy / Codex / Claude Code / Cursor / TRAE CN / Doubao Work / DeepSeek
  └─ DB watch 200 ms + file watch + consulta de uso cada 5 minutos
        ↓
  server/sources/  entrada, nombres, salas, máquina de estados,
                   tokens / tiempo / créditos, propio vs subagentes
        ↓
  server/model/office.ts  instantánea de la oficina (salas, mesas, personajes, actividad, estadísticas)
        ↓  SSE /api/stream
  client/  oficina pixelada, detalle, rankings diarios, calendario de historial
```

- `server/` usa solo módulos nativos de Node (cero dependencias de runtime); `client/` es el frontend; `shared/` tiene código común y diccionarios.
- Las rutas se gestionan con `OFFICECREW_*_DIR` y Ajustes; `~/.officecrew` guarda solo nombres, timelapse, estadísticas y sobrescrituras de carpetas.
- Todo texto visible pasa por `tr('中文原文')`; `npm run i18n:check` garantiza paridad de las cuatro traducciones.

## Configuración rápida

Todas las variables usan el prefijo `OFFICECREW_` y pueden ir en `.env`; las carpetas editadas en Ajustes se guardan en `~/.officecrew/paths.json`, y las variables de ambiente prevalecen. Documentación completa del servidor en `server/README.md`.

### Escucha y seguridad

| Variable | Valor por defecto | Función |
|---|---|---|
| `OFFICECREW_PORT` / `OFFICECREW_HOST` | `8181` / `127.0.0.1` | Puerto y dirección; fuera de loopback desactiva terminal y mensajes |
| `OFFICECREW_BIND` | Compose: `127.0.0.1` | Solo Docker: interfaz del host para el puerto publicado; terminal solo en loopback |
| `OFFICECREW_ALLOWED_HOSTS` | — | Nombres extra aceptados en `Host`/`Origin` (separados por coma) |
| `OFFICECREW_TERMINAL` | activo (solo local) | `0` desactiva terminal, aprobaciones y mensajes (no se puede activar si está expuesto) |
| `OFFICECREW_MENSAGENS` | sigue al terminal | `0` desactiva solo mensajes desde la oficina |
| `OFFICECREW_PTY` | desactivado | `1` activa terminal interactivo (solo local, fuera de Docker) |
| `OFFICECREW_PERMISSION_TIMEOUT` | `300` | Segundos que el hook espera respuesta de la oficina (5–1800) |
| `OFFICECREW_REMOTE_ALLOW` | `permissions` | Acciones permitidas desde el móvil: `permissions` / `messages` / `terminal` / `spawn` / `none` |

### Carpetas y ventanas de herramientas

| Variable | Valor por defecto | Función |
|---|---|---|
| `OFFICECREW_WORKBUDDY_DIR` / `OFFICECREW_WORKBUDDY_DAYS` | `~/.workbuddy` / `30` | Raíz de datos y ventana de días de WorkBuddy |
| `OFFICECREW_CLAUDE_DIRS` / `OFFICECREW_CLAUDE_DAYS` | automático / `30` | Directorios de cuenta (separados por coma) y días de Claude Code |
| `OFFICECREW_CODEX_DIRS` / `OFFICECREW_CODEX_DAYS` | automático / `30` | Directorios y días de Codex |
| `OFFICECREW_CURSOR_DIR` / `OFFICECREW_CURSOR_DAYS` | según plataforma / `30` | Raíz y días de Cursor |
| `OFFICECREW_TRAE_DIR` / `OFFICECREW_TRAE_DAYS` | `~/.trae-cn` / `30` | Raíz y días de TRAE CN |
| `OFFICECREW_TRAE_EVENTS` / `OFFICECREW_TRAE_WORKSPACES` | `~/.officecrew/trae-events` / automático | Eventos de hook y workspaceStorage de TRAE |
| `OFFICECREW_DOUBAO_DIR` / `OFFICECREW_DOUBAO_DAYS` | según plataforma / `30` | Raíz y días de Doubao Work |
| `OFFICECREW_DEEPSEEK_DIR` / `OFFICECREW_DEEPSEEK_DAYS` | `~/.dsh` / `30` | Raíz y días de DeepSeek (también acepta `DSH_HOME`) |
| `OFFICECREW_ACCOUNTS` | — | JSON para personalizar nombres, letras y colores de cuentas |

### Funciones y apariencia

| Variable | Valor por defecto | Función |
|---|---|---|
| `OFFICECREW_DATA_DIR` | `~/.officecrew` (Docker: `/data`) | Datos propios (nombres, timelapse, estadísticas, `paths.json`) |
| `OFFICECREW_USAGE_DIR` | `~/.officecrew/usage` (Docker: `/usage`) | Carpeta de uso escrita por statusline o mod |
| `OFFICECREW_TIMELINE` | activo | `0` desactiva grabación del timelapse |
| `OFFICECREW_LANG` | sigue el sistema | Idioma del servidor: `zh-CN` / `en` / `pt-BR` / `es` / `fr` |
| `OFFICECREW_DEMO` | desactivado | `1` inicia en modo demostración |
| `OFFICECREW_CODEX` | activo | `0` desactiva la fuente Codex |
| `OFFICECREW_CODEX_BIN` / `OFFICECREW_CLAUDE_BIN` | `codex` / `claude` en PATH | Ejecutables para mensajes y terminal interactivo |
| `OFFICECREW_UPDATE_CHECK` | activo | `0` desactiva comprobación de versión cada 6 h |
| `OFFICECREW_WORLD` / `OFFICECREW_WORLD_URL` | desactivado / — | Requiere `1` y URL `https://` o `wss://` para activar World |
| `OFFICECREW_IN_DOCKER` | automático (`/.dockerenv`) | `1` indica PIDs del host, sin verificación de PID |

## Desarrollo y verificación

```bash
npm run verify      # typecheck + i18n:check + brand:check + test + build
npm test            # 2103 aprobados (198 archivos, 2 omitidos)
npm run i18n:check  # 3142/3142 claves en en / es / fr / pt-BR
npm run brand:check # marca, enlaces relativos, logotipo pixelado y archivos legados
npm run build       # compila dist/
```

- Estructura: `client/` frontend, `server/` servidor, `shared/` código común y diccionarios, `scripts/` build/instalación/gate, `mod/` plugins Claude Code, `electron/` wrapper desktop, `docs/` documentación.
- Todo texto visible pasa por `tr('中文原文')`; `npm run brand:check` evita regresiones de marca (logotipo pixelado de la barra, READMEs en cinco idiomas, nombres de las siete herramientas y enlaces locales).
- CI en `.github/workflows/ci.yml` instala Node según `.nvmrc` y ejecuta typecheck, i18n:check, test, build y brand:check en orden.

## Solución de problemas

| Síntoma | Causa y solución |
|---|---|
| La página no abre | Confirma `npm run build` y servicio activo; revisa conflicto de puerto con `OFFICECREW_PORT=8182 npm start` o consulta `~/.officecrew/standalone.log` |
| "execution capability expired" al iniciar | Credencial temporaria heredada de una herramienta IA con sandbox; usa `./start-clean.sh` con doble fork + setsid externo |
| No aparecen personajes de una herramienta | Ninguna sesión en los últimos 30 días o directorio no detectado; revisa la insignia "Encontrado" en Ajustes > Carpetas de herramientas o define `OFFICECREW_*_DIR` |
| Terminal, mensajes o aprobaciones en gris | Servidor fuera de loopback (`OFFICECREW_HOST`/`OFFICECREW_BIND`) o `OFFICECREW_TERMINAL=0`; bloqueo de seguridad — vuelve a `127.0.0.1` |
| Tokens muestran 0 | La fuente no expone uso por solicitud (p. ej. TRAE CN cifrado); sin estimación por diseño — vea la tabla superior |
| Sala asignada incorrectamente | Las salas usan la ruta más larga en `cwd` / `space_id` / `project_roots`; arrastra la sesión al proyecto correcto en Ajustes |
| Docker no ve sesiones | Verifica que `npm run docker:up` montó los directorios y que `OFFICECREW_BIND` sea `127.0.0.1` |
| `npm install` falla por versión de Node | Requiere Node >= 22.15 (recomendado 22.23.2 de `.nvmrc`) para `node:sqlite` y `zstdCompressSync` |
| Falta traducción en la interfaz | Ejecuta `npm run i18n:check` para localizar claves ausentes; los textos nuevos deben usar `tr('中文原文')` y las cuatro traducciones |

## Créditos y licencia

**Pixel Crew se apoya en hombros de gigantes.** Este es un fork independiente modificado de OfficeCrew, de musenli (Apache-2.0), derivado a su vez de Habblaud, de Márcio Junior (MIT). El proyecto original creó la oficina pixelada, la simulación social, el terminal y la estructura multiherramienta; Pixel Crew reescribe **WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work y DeepSeek** en una capa unificada de entrada, uso y sincronización en vivo, y añade history providers y rankings diarios para las siete.

- Se conservan íntegros `LICENSE` (Apache-2.0), `NOTICE` y `licenses/` (xterm.js, Pixelify Sans)
- Cada archivo modificado lleva el aviso `Modified 2026 by nebulac666 for Pixel Crew`; lista completa en [MODIFICATIONS.md](../MODIFICATIONS.md)
- Se mantienen identificadores internos (`OFFICECREW_*`, nombre del servicio Docker, plugins y el directorio `~/.officecrew`) por compatibilidad; Pixel Crew es un proyecto independiente, sin vínculo con los autores originales

<p align="center">
  <sub>Built for people who want to see what their agents are actually doing.</sub>
</p>
