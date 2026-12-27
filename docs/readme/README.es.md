<!-- Modified 2026 by nebulac666 for Pixel Crew. Based on OfficeCrew by musenli (Apache-2.0); see NOTICE and docs/MODIFICATIONS.md. -->

<p align="center">
  <img src="../../client/public/assets/brand/logo-mark@4x.png" width="104" alt="Logo de Pixel Crew: un edificio de oficinas en pixel art" />
</p>

<h1 align="center">Pixel Crew</h1>

<p align="center">
  <strong>Tus agentes de IA no deberían esconderse en terminales.</strong><br />
  Reúne a <b>WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work y DeepSeek</b> en una única oficina de píxeles en vivo-<br />
  mira quién programa, quién espera tu respuesta, quién delegó subagentes y quién descansó hoy.
</p>

<p align="center">
  <a href="../../README.md">简体中文</a> · <a href="README.en.md">English</a> · <a href="README.pt-BR.md">Português</a> · <b>Español</b> · <a href="README.fr.md">Français</a>
</p>

<p align="center">
  <img alt="Node.js 22.15+" src="https://img.shields.io/badge/node-%E2%89%A522.15-5fa04e?logo=node.js&logoColor=white" />
  <img alt="Cero dependencias de ejecución" src="https://img.shields.io/badge/runtime%20deps-0-f08a3c" />
  <img alt="Siete herramientas unificadas" src="https://img.shields.io/badge/unified-7%20tools-8e44ad" />
  <img alt="Licencia Apache-2.0" src="https://img.shields.io/badge/license-Apache--2.0-blue" />
</p>

<p align="center">
  <img src="../screenshots/overview.png" width="860" alt="Vista general de la oficina Pixel Crew: marca PixelCrew arriba, lista de salas y agentes a la izquierda, salas ligadas a proyectos reales con personajes escribiendo, esperando y descansando" />
</p>

<p align="center">
  <img src="../screenshots/office.gif" width="860" alt="Animación de la oficina Pixel Crew: personajes escribiendo, subagentes con insignia SUB y burbujas con llamadas de herramientas en vivo" />
</p>

---

## Índice

- [Por qué Pixel Crew](#por-qué-pixel-crew)
- [Cómo es la oficina](#cómo-es-la-oficina)
- [Instalación](#instalación)
- [Integraciones opcionales](#integraciones-opcionales)
- [Lo que ves](#lo-que-ves)
- [Interactuar desde la oficina](#interactuar-desde-la-oficina)
- [Definiciones de datos, sin ambigüedades](#definiciones-de-datos-sin-ambigüedades)
- [Herramientas admitidas y límites de lectura](#herramientas-admitidas-y-límites-de-lectura)
- [Vida social](#vida-social)
- [Pixel Crew World](#pixel-crew-world)
- [Más funciones](#más-funciones)
- [Privacidad y seguridad](#privacidad-y-seguridad)
- [Cómo funciona](#cómo-funciona)
- [Configuración rápida](#configuración-rápida)
- [Desarrollo y verificación](#desarrollo-y-verificación)
- [Solución de problemas](#solución-de-problemas)
- [Aviso legal](#aviso-legal)
- [Créditos y licencia](#créditos-y-licencia)

## Por qué Pixel Crew

Ejecutar a la vez WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work y DeepSeek, delegar subtareas y ausentarse diez minutos significaba antes hurgar en terminales y bases de datos para saber **quién terminó, quién se atascó, quién espera tu aprobación y dónde fueron los tokens de ayer**.

Pixel Crew lee únicamente los archivos de sesión locales que esas herramientas ya escriben y los convierte en un **panel espacial en vivo**: cada proyecto real es una sala y cada sesión un personaje con nombre que escribe, levanta la mano y descansa. Sin plugins obligatorios, sin modificar datos de sesión, **vinculado a `127.0.0.1` por defecto**.

## Cómo es la oficina

<p align="center">
  <img src="../screenshots/overview.png" width="860" alt="Vista general de la oficina Pixel Crew" />
</p>

- **El edificio**: vestíbulo con ascensores, cocina, baños y salón; cada proyecto con una sesión abierta recibe una sala a lo largo del pasillo. Contadores y uso arriba, salas y agentes a la izquierda, flujo de actividad abajo.
- **Detalles del personaje**: al abrirlo ves actividad actual, tareas con progreso, subagentes, línea de tiempo y estadísticas; la barra superior agrega el uso por cuenta y el flujo muestra llamadas de herramientas en vivo.
- **Colaboración a la vista**: los subagentes son compañeros con nombre propio e insignia `SUB`. Llegan en ascensor, trabajan en la sala del proyecto y, al terminar, caminan hasta el agente que los llamó para entregarle el resultado (📦) antes de marcharse.
- **Te necesita**: cuando un agente espera un permiso o una respuesta en la terminal, corre a su mesa y levanta la mano, con alerta parpadeante y aviso en pantalla (opcionalmente con sonido y notificación del navegador). Puedes aprobar, responder o enviar la siguiente instrucción allí mismo.
- **Esperando shell**: si el agente acaba el turno pero deja un comando en marcha (pruebas, compilación, despliegue…), se queda en su mesa con un reloj de arena sobre la cabeza y una burbuja con el comando y el tiempo transcurrido. Come palomitas mirando la terminal; a los 3 min cruza los brazos y gira en la silla; a los 10 min acumula telarañas; a los 25 min se queda dormido. Al terminar, celebra con confeti — o recibe una nube de lluvia si falló.
- **Se apagan las luces**: al cerrar la última sesión del proyecto, el último personaje va al interruptor, apaga las luces y sale en ascensor; la sala se desmonta y se convierte en jardín hasta que llega un proyecto nuevo. Si el jardín queda entre dos salas, la sala más lejana se traslada allí, sin huecos en el edificio.
- **Día, noche y móvil**: el cielo de las ventanas y la iluminación siguen la hora local; la interfaz se adapta a pantallas pequeñas con cajón de salas y panel de detalle desde abajo.
- **Modo Demo**: `OFFICECREW_DEMO=1 npm run dev` muestra proyectos, personas y cuentas ficticios sin tocar las sesiones reales.

> Las dos imágenes de arriba son capturas propias de Pixel Crew (con la barra PixelCrew); el aspecto exacto de tu oficina depende de tu máquina.

## Instalación

### Requisitos

- **Node.js >= 22.15** (`node:sqlite` y `zstdCompressSync` integrados; recomendado 22.23.2 de `.nvmrc`)
- macOS / Linux / Windows, con al menos una de las siete herramientas en uso local
- Cero dependencias de ejecución (el servidor usa solo módulos integrados de Node)

### Inicio rápido en 60 segundos

```bash
git clone https://github.com/nebulac666/pixel-crew.git
cd pixel-crew
npm install
npm run build
./start-clean.sh
```

Abre **<http://127.0.0.1:8181>**.

### Formas de iniciar

| Método | Comando | Cuándo usarlo |
|---|---|---|
| Inicio en sandbox | `./start-clean.sh` | Limpia `NODE_OPTIONS` y credenciales temporales del sandbox para que Node acceda al sistema de archivos real |
| Inicio normal | `npm start` | Ya compilado, sin inyección de sandbox |
| Desarrollo | `npm run dev` | Reinicia al cambiar el código |
| Modo Demo | `OFFICECREW_DEMO=1 npm run dev` | Vista previa con sesiones simuladas si aún no hay sesiones reales |
| Docker | `npm run docker:up` | Monta solo los directorios detectados, de solo lectura; `npm run docker:down` detiene, `npm run docker:logs` muestra registros |
| Escritorio (experimental) | `npm run electron:dev` | Envoltorio Electron; comandos de empaquetado en `package.json` |

Para dejar el servicio **desligado de la terminal** dentro de una herramienta de IA en sandbox, envuelve `start-clean.sh` con doble fork + setsid externo; el script solo limpia el entorno y ejecuta el servidor.

### Acceso desde el móvil (opcional, con login y HTTPS)

```bash
npm run remote:setup             # genera CA local, certificado, usuario y hash scrypt de la contraseña en .env
npm run remote:mdns              # anuncia https://<name>.local (opcional)
npm run docker:up -- --no-build  # recrea el contenedor para publicar el nuevo puerto (Docker)
npm run remote:setup -- --off    # desactiva el puerto del móvil
```

El segundo puerto tiene HTTPS, usuario y contraseña, y una cookie firmada con HMAC (`HttpOnly`, `SameSite=Strict`, `Secure`). Solo se guarda el hash scrypt; la clave de la CA permanece en `~/.officecrew/remote-tls/ca` y nunca entra al contenedor. Lo permitido en ese puerto lo define `OFFICECREW_REMOTE_ALLOW` (por defecto `permissions`; también `messages`, `terminal`, `spawn`, `none`). Las rutas de plugins, el auxiliar del host, el editor de personajes y renombrar salas nunca funcionan por el puerto del móvil.

### Qué monta Docker

`npm run docker:up` detecta cuentas en el host y genera `docker-compose.override.yml` (fuera del Git), montando **solo directorios de sesiones y transcripts, de solo lectura**: `sessions/` y `projects/` de Claude Code; `sessions/`, `archived_sessions/` y `thread-writer-locks/` de Codex; `~/.officecrew/usage/`. La carpeta de la cuenta nunca se monta entera (contiene credenciales y configuración), y `auth.json`, `config.toml`, registros y bases SQLite de Codex quedan fuera. El contenedor corre como usuario sin privilegios, sistema de archivos de solo lectura, `cap_drop: ALL` y `no-new-privileges`.

### Actualizar y desinstalar

```bash
git pull
npm install
npm run build
# Reinicia el servicio; los datos en ~/.officecrew se conservan
```

Ajustes › Acerca de comprueba versiones nuevas cada 6 horas (`OFFICECREW_UPDATE_CHECK=0` lo desactiva). Para desinstalar, detén el servicio, ejecuta los comandos `mod:uninstall` / `hooks:uninstall` / `usage:uninstall` / `codex:uninstall` / `remote:setup -- --off` que necesites y elimina la carpeta del proyecto. `~/.officecrew` guarda nombres personalizados, timelapse y estadísticas diarias; bórralo solo si quieres perder esos datos.

## Integraciones opcionales

Las siete herramientas funcionan sin instalar nada. Estos complementos solo escriben archivos locales:

| Comando | Qué hace |
|---|---|
| `npm run mod:install` | Instala el plugin de Pixel Crew para cuentas Claude Code (uso en vivo, `/officecrew`, aprobación de permisos, mensajes); `mod:status`, `mod:uninstall` |
| `npm run mod:install -- --sem-permissoes` | Instala uso y mensajes sin gestionar aprobaciones |
| `npm run mod:install -- --sem-mensagens` | Instala uso y aprobaciones sin mensajes desde la oficina |
| `npm run usage:install` | En Claude Code anterior a 2.1.287, añade un tap en la statusline para capturar uso de 5 h y semanal; `usage:status`, `usage:uninstall` |
| `npm run hooks:install` | En versiones antiguas, instala el hook `PermissionRequest` para aprobar y responder desde la oficina; `hooks:status`, `hooks:uninstall` |
| `npm run codex:install` | Instala hooks de Codex (sesión, herramienta, aprobación, fin de turno); `codex:status`, `codex:uninstall`; `npm run codex:bridge` hace de puente de mensajes en Docker |
| `npm run remote:setup` | Configura un segundo puerto con login y HTTPS para el móvil; `remote:mdns` anuncia la dirección |

El plugin exige **Claude Code 2.1.287 o superior** (`claude --version`). Las sesiones ya abiertas lo cargan con `/reload-plugins` (o al reabrirlas). Los instaladores antiguos hacen copia de seguridad de `settings.json` antes de editarlo; `mod:install` retira el tap y el hook viejos para evitar capturas o respuestas duplicadas. Los hooks de Codex deben aprobarse en `/hooks`; se ejecutan mediante el login shell, por lo que el instalador elige un Node 22+ (o pasa `--node <ruta>`). Todos los instaladores apuntan a esta carpeta: si la mueves, vuelve a ejecutarlos.

## Lo que ves

- **Una sola regla para siete herramientas** — WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work y DeepSeek comparten ventana de 30 días, nombres, salas, máquina de estados, sincronización en tiempo real y calendario de historial
- **Estados del personaje** — escribiendo (ejecuta herramientas), esperando aprobación (mano levantada), esperando a compañeros, inactivo (salón), desconectado; las burbujas muestran la herramienta actual y el motivo de espera, los subagentes llevan insignia `SUB`
- **Salas y mesas** — cada `cwd` / espacio real es una sala; arrastra una sesión a otro proyecto y el personaje se muda al instante; renombrar, eliminar y archivar se sincronizan sin dejar fantasmas
- **Tokens auditables** — suma por petición de `input + output + cache_read_input + cache_creation_input` (incluye aciertos de caché), agrupada por día local en 30 días / 7 días / hoy
- **Totales de sala por proyecto real** — el uso de la sala cubre **todas las sesiones históricas bajo ese `cwd`** (incluidas eliminadas/archivadas), no solo el personaje sentado ahí; los detalles separan "propio / subagentes"
- **Clasificaciones diarias y tablón del holgazán** — tokens históricos, tiempo histórico, tokens de hoy, tiempo de hoy, más la clasificación de quien menos trabajó hoy, con medallas y acceso a detalles
- **Temas, día/noche y timelapse** — temas estacionales, luz diurna y nocturna, grabación diaria de timelapse (`OFFICECREW_TIMELINE=0` la desactiva); efectos de sonido opcionales
- **GitHub en la oficina** — lee eventos locales de los transcripts y muestra PRs fusionados o CI fallido como avisos y pancartas; sin API ni token de GitHub
- **De verdad en tiempo real** — observación de base de datos y archivos a 200 ms + sondeo de uso cada 5 minutos; altas, bajas, archivados, renombres y cambios de proyecto se sincronizan al instante
- **Sin estimaciones, sin inventos** — las fuentes sin uso legible se quedan en 0; interfaz en Español, English, 简体中文, Português y Français con 3142/3142 claves verificadas por pruebas

## Interactuar desde la oficina

Toda capacidad que **actúa sobre sesiones** (terminal, mensajes, aprobación de permisos, editor de personajes, terminal interactivo) se habilita solo cuando el servidor escucha en `127.0.0.1` y `OFFICECREW_TERMINAL` no está desactivado. Exponer el puerto a la red las desactiva todas sin posibilidad de forzarlas.

### Estados y detalles

Abre un personaje para ver llamadas de herramientas, transcripción, reparto de uso (propio / subagentes), hora de inicio, tareas y su sección de vida social. Esperando permiso levanta la mano con alerta parpadeante; esperando shell muestra el reloj de arena y el tiempo transcurrido.

### Terminal de solo lectura

Inspecciona transcripciones de WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work y DeepSeek. Los tokens Bearer, `TOKEN=`, `sk-…`, `ghp_…`, claves `AKIA…`, JWT y contraseñas en URLs se sustituyen por `***` antes de llegar al navegador, y los textos largos se truncan. Solo se sirve en loopback desde `localhost` / `127.0.0.1`; las IPs de red y los nombres de `OFFICECREW_ALLOWED_HOSTS` se rechazan.

### Aprobar permisos y responder preguntas

Con `mod:install` (o `hooks:install` antiguo), las solicitudes de permiso y las preguntas llegan a la oficina con el comando o diff completo: aprobar, denegar o responder. Ante la duda (servidor caído, error, tiempo de espera agotado), el hook no decide y manda decidir a la terminal. Tiempo de espera predeterminado: 300 segundos (`OFFICECREW_PERMISSION_TIMEOUT`). En equipos compartidos instala con `mod:install -- --sem-permissoes`.

### Enviar mensajes

El mensaje entra en la sesión como si lo hubieras escrito: Codex usa `codex queue`, Claude Code usa el plugin `officecrew-mensagens` o `hooks:install`. El texto no se guarda y desaparece del servidor al entregarse. `OFFICECREW_MENSAGENS=0` desactiva solo los mensajes. Ojo: cualquier programa de esta máquina que acceda a `http://localhost:8181` —incluido un agente ejecutando un comando— puede dejar un mensaje en una sesión con el plugin; no lo instales en equipos compartidos ni con agentes sin supervisión.

### Terminal interactivo (desactivado por defecto)

`OFFICECREW_PTY=1` permite tomar el control, crear y cerrar sesiones de Claude Code en cualquier carpeta, incluso ejecutar `!comando` en el shell; `OFFICECREW_CLAUDE_BIN` elige el ejecutable. Solo local, no dentro de Docker, con las mismas protecciones del terminal. Antes de cerrar un proceso externo, el servidor comprueba que el PID sigue siendo ese Claude Code (misma hora de inicio y ejecutable). En equipos compartidos déjalo apagado.

### Personajes, salas e idiomas

- **Editar personaje**: nombre visible, letra, color, rasgos y frase típica, guardados en `~/.officecrew/names.json`; "volver al azar" restaura la identidad
- **Renombrar sala**: `POST /api/rooms/rename` guarda en `rooms.json` dentro de la carpeta de datos; vacío restaura el nombre de la carpeta
- **Idioma de la interfaz**: cambia entre Español, English, 简体中文, Português y Français en Ajustes; el texto del servidor sigue `OFFICECREW_LANG`
- **Dictado**: el cuadro de entrada admite voz a texto mediante Whisper / ffmpeg local; ajusta `OFFICECREW_WHISPER_BIN` y `OFFICECREW_FFMPEG_BIN` si hace falta

### Temas, sonidos, timelapse y Demo

Ajustes ofrece temas estacionales, día/noche, efectos de sonido y reproducción del timelapse; `OFFICECREW_TIMELINE=0` desactiva la grabación y los archivos se borran a los 7 días. El modo Demo (`OFFICECREW_DEMO=1`) usa datos ficticios y nunca entra en las estadísticas reales.

### GitHub en la oficina y «Mi día»

Los eventos de GitHub provienen de líneas del transcript (`git push`, `gh pr create|merge|checks`, `gh run watch|view`, `gh release create` y `gitOperation` de Claude Code): un PR abierto/fusionado o un release dispara 12 s de celebración; el CI rojo activa una alerta hasta que aparece CI verde o pasan 10 minutos. Los comandos con error, bloqueados o interrumpidos no generan evento. «Mi día» agrega tiempo por estado, proyectos, cuentas, horas, esperas, tokens y coste, conservando solo cifras agregadas durante 30 días, sin contenido de conversación.

## Definiciones de datos, sin ambigüedades

| Métrica | Definición |
|---|---|
| `token` | Suma de `input + output + cache_read_input + cache_creation_input` por petición, deduplicada por `message.id` |
| Tiempo de trabajo | Actividades reales contiguas con brecha <= 30 min se fusionan en un segmento; la suma se muestra como "historial XX min · hoy XX min" junto a los tokens |
| Inicio de inactividad | Se mide desde el **fin del último trabajo** (`lastWorkEndAt`), no desde la creación de la sesión; esperar a compañeros sigue contando como trabajo |
| Créditos gastados | De `session_usage.credit_json` agrupados por hora de petición en días locales, mostrados como `XX分` en la barra superior (por ahora solo WorkBuddy) |
| Asignación de sala | Coincidencia de ruta más larga sobre `cwd` / `space_id` / `project_roots` reales; arrastrar la sesión mueve al personaje al instante |
| Cadencia de refresco | 200 ms para base de datos y archivos de sesión; sondeo de uso cada 5 minutos con "actualizado hace X" arriba a la derecha |
| Uso del plan | Ventanas de 5 h y semanales de Claude Code capturadas por statusline o caché, marcadas como obsoletas a los 30 min; nunca inventadas como 0% |
| Sin estimaciones | Las fuentes sin uso legible permanecen en 0, sin adivinar |

## Herramientas admitidas y límites de lectura

| Herramienta | Entrada y sincronización | Uso e historial |
|---|---|---|
| **WorkBuddy** | `workbuddy.db` + propiedad de espacio en la barra lateral + nombres de automatizaciones, sesiones de 30 días | Tokens por petición, créditos gastados, máquina de estados real, subagentes, terminal de solo lectura |
| **Codex** | `~/.codex` rollout + mayor coincidencia de `project_roots` | Tokens por petición (con caché), fusión de hilos padre/hijo, tiempo de trabajo, uso y clasificaciones |
| **Claude Code** | `~/.claude/projects` + títulos personalizados, sesiones de 30 días | Tokens por petición (con caché), solicitudes de permiso, subagentes, terminal de solo lectura |
| **Cursor** | `~/.cursor/projects/<slug>/agent-transcripts` | Tokens y tiempo de trabajo por petición en JSONL |
| **TRAE CN** | Sesiones y registros de workspace en `~/.trae-cn` | `session_memory` + comandos + eventos de hooks; los transcripts originales están cifrados y los tokens ilegibles quedan en 0 |
| **Doubao Work** | Directorios de sesión en `Application Support/DoubaoWork` | Tokens y tiempo de trabajo por petición en `trajectory.jsonl` |
| **DeepSeek** | Directorios de sesión en `~/.dsh` (descompresión zstd) | Tokens y tiempo de trabajo por petición en `session.v4.jsonl.zstd` |

> Además de estas siete, los directorios de CLI independientes (p. ej. `~/.workbuddy-cli`, `~/.trae-cli`, `~/.doubao-cli`) también entran cuando sus rutas difieren, para que la misma sesión no aparezca dos veces.
>
> **Límites honestos**: Cursor, TRAE CN, Doubao Work y DeepSeek son de solo lectura — sin mensajes bidireccionales, aprobación de permisos, estados detallados de espera de shell ni personajes separados para subagentes; los transcripts de TRAE CN están cifrados, así que los tokens se mantienen en 0 sin estimación; los créditos gastados solo existen en WorkBuddy.

## Vida social

Cuando dos o más agentes no tienen nada que hacer — inactivos o esperando shell más de 40 segundos — se reúnen. Cada personaje extrae **2 o 3 rasgos de personalidad** de su semilla (la misma persona en cualquier navegador), además de amigos y rivales, lo que decide qué prefiere hacer, con quién y qué dice. Quien espera shell solo abandona la mesa para una reunión y se lleva el reloj de arena; al terminar el comando, vuelve corriendo.

| | Reunión | Qué ocurre |
|---|---|---|
| 📺 | **TV en el salón** | Fútbol, telenovela o dibujos con palomitas; los hinchas celebran el «GOL» y quien ama las siestas puede dormirse en el sofá |
| 🎮 | **Videojuegos** | Dos en el sofá con mandos, pantalla dividida (carreras o lucha), al mejor de 3, burlas y público |
| 👾 | **Máquinas recreativas** | Duelo único en las dos máquinas del salón |
| 🏓 | **Ping-pong** | Hasta 5 puntos, pelota de un lado a otro, marcador en burbujas y seguidores tras la mesa |
| ☕ | **Charla en la cocina** | Café o agua en la mesa larga: cotilleos con nombres de compañeros, chistes, trabajo y comentarios según la hora |
| 💬 | **Conversación** | Dos compañeros de pie en una esquina del vestíbulo, la cocina o el salón |
| ✊ | **Piedra, papel o tijera por monedas** | «Jo… Ken… Po!», gestos sobre la cabeza, las monedas vuelan del perdedor al ganador; los empates se repiten |
| 💄 | **Espejo del baño** | Lápiz de labios o peine, rostro reflejado y brillo final; solo o en pareja |

**14 rasgos de personalidad**: 🏆 Competición · 🎲 Apuestas · 🎮 Videojuegos · 📺 TV y series · 🗣️ Cotilleo · 💄 Vanidad · ☕ Cafeína · 😂 Humor · 🏓 Deportes · 🙈 Timidez · 💰 Ahorro · 😴 Siestas · 🧘 Calma · 📚 Lectura. Los rasgos cambian qué elige cada uno, a quién llama, qué dice e incluso quién juega mejor; cada personaje tiene además una frase típica, y al pasar el ratón sobre un rasgo se muestra su efecto.

**Monedas virtuales 🪙** (puro espectáculo, sin efecto en agentes reales): llega con 🪙100 (subagentes 🪙30), +🪙10 por tarea completada, +🪙5 por petición atendida, +🪙15 cuando un subagente entrega resultado, más apuestas de piedra-papel-tijera limitadas al saldo menor. Las monedas, el récord, los rasgos y el libro de cuentas viven en el `localStorage` **de este navegador** y se olvidan 3 días después de la salida del agente.

## Pixel Crew World

World es una ciudad pixelada en línea donde cada Pixel Crew se convierte en un edificio que se ilumina en vivo mientras trabajan los agentes. **Está desactivado por defecto y sin servidor predefinido**; se activa solo con `OFFICECREW_WORLD=1` y `OFFICECREW_WORLD_URL` (`https://` o `wss://`; con `OFFICECREW_WORLD_DEV=1` se admite `http://127.0.0.1:<puerto>` o `http://host.docker.internal:<puerto>` para pruebas locales). **Nada sale de tu ordenador hasta que creas una cuenta e inicias sesión**; `OFFICECREW_WORLD=0` oculta todas las rutas y la interfaz.

### Configuración y cuenta

| Variable | Valor por defecto | Finalidad |
|---|---|---|
| `OFFICECREW_WORLD_URL` | — | Dirección del servidor World, solo `https://` o `wss://`, sin ruta; vacía mantiene apagado |
| `OFFICECREW_WORLD` | apagado | `1` habilita todas las rutas y la interfaz de World |
| `OFFICECREW_WORLD_DEV` | apagado | `1` permite un servidor World local sin TLS |

Regístrate en la ventana World de la barra superior con correo, nombre de jugador (3–20 caracteres, único en la ciudad), contraseña (>= 12 caracteres; se rechazan contraseñas filtradas), código de 6 dígitos por correo y aceptación de los [Términos de uso](../../docs/world/termos.md) y la [Política de privacidad](../../docs/world/privacidade.md). Las cuentas entran en lista de espera y se aprueban por lotes; un cliente abierto consulta automáticamente cada 30 minutos. El token del dispositivo vive solo en `<dataDir>/world.json` (modo 600) y aparece únicamente en la cabecera `Authorization: Bearer` y en el `hello` del WebSocket — nunca en el navegador, instantánea, registros ni URL.

### Frontera de privacidad

Del edificio solo salen: el tema, un piso por sala abierta (con código aleatorio que cambia cada día) y, por agente, la herramienta, el estado, la apariencia, el nombre dibujado y la franja de tareas completadas ese día. Las rutas, nombres de proyectos, títulos, comandos, mensajes, código, coste, modelo, rama e identidad de la cuenta **nunca salen**. La lista campo a campo está en [privacidade.md](../../docs/world/privacidade.md); «Ver lo que se envió» muestra el JSON exacto y su tamaño en bytes del último envío (`GET /api/world/last-uplink`).

### Edificio, ciudad, visitas y sociabilidad ligera

- **Edificio**: aprobada la cuenta y creado el personaje, el edificio se levanta por WebSocket y sigue la oficina en vivo; la tarjeta «Tu edificio» muestra conexión, pisos, agentes, último envío y motivo de rechazo; los edificios «no verificados» quedan fuera de clasificaciones y permiten disputa
- **Visibilidad**: en vivo (pisos, contadores, estado) o modo discreto (solo encendido/apagado y número de pisos); cerrar visitas, ocultar país, mostrar tokens solo por franjas (o desactivarlos), clasificaciones y avisos de golpes son opcionales
- **Ciudad**: el botón World de la barra cambia la oficina por la ciudad; camina con flechas/WASD o haciendo clic, con minimapa en la esquina. Junto a una puerta, **Enter (E)** entra en la oficina en vivo del dueño, con nombres de salas ficticios, solo lectura y sin contenido de trabajo
- **Sociabilidad ligera**: sin texto libre — **L** da «me gusta» al edificio de la puerta, **G** abre la ruleta de saludos (10 frases preparadas y traducidas para quien las lee), **K** llama a la puerta de quienes lo aceptan; uno de 8 sellos por edificio y día en recepción; termómetro de la meta semanal de la ciudad con fuegos artificiales al alcanzarla; la tarjeta «Mientras no estabas» muestra recuentos de visitas, gustos y sellos, nunca quiénes fueron
- **Pausar / salir / eliminar / exportar**: pausar apaga el edificio al instante conservando el solar; salir retira el edificio pero conserva cuenta y personaje; eliminar cuenta requiere código por correo y borra `world.json` localmente; «Descargar mis datos» exporta una vez al día lo que World guarda sobre tu cuenta
- **Datos veraces**: World solo funciona si los edificios son reales; inventar o inflar pisos, agentes, estados, tokens o personajes infringe los Términos y conlleva el baneo. Protocolo en [`shared/world/README.md`](../../shared/world/README.md)

## Más funciones

- **Calendario de historial** — consulta por fecha los últimos 7 / 30 / 90 días o un rango personalizado; índice compartido y lista de entregables de las siete herramientas
- **Clasificaciones diarias** — cuatro tablas + la de quien menos trabajó hoy, medallas y clic para detalles
- **Temas y timelapse** — temas estacionales, día/noche y reproducción diaria
- **Ajustes › Mostrar oficina y agentes** — oculta salas o personajes concretos (visual, barra lateral, flujo y recuentos juntos, sin alterar estadísticas locales)
- **Ajustes › Carpetas de herramientas** — rutas reales con distintivo «Encontrado»; también se pueden sobrescribir en `~/.officecrew/paths.json`
- **Enmascarado antes de mostrar** — tokens, secretos, JWT y contraseñas en URLs se sustituyen por `***`

## Privacidad y seguridad

- **Fuente de solo lectura** — lee únicamente archivos y bases locales que esas herramientas ya escriben; **no lee credenciales ni sube contenido**; las únicas escrituras provienen de los instaladores que ejecutas, que hacen copia de `settings.json` antes
- **Local por defecto** — escucha en `127.0.0.1`; exponer el puerto desactiva automáticamente terminal, aprobación, mensajes, editor de personajes y renombrar salas, sin forma de forzarlos
- **Enmascarado antes de mostrar** — tokens Bearer, `-u usuario:contraseña`, `TOKEN=`, `sk-…`, `ghp_…`, claves `AKIA…`, JWT y contraseñas en URLs se convierten en `***`
- **Protección de Host / Origin** — acepta solo `localhost`, `*.localhost`, IPs y nombres listados en `OFFICECREW_ALLOWED_HOSTS`, bloqueando DNS rebinding y POST de otros orígenes; la página no puede incrustarse
- **Terminal solo local** — las transcripciones y los títulos de sesiones cerradas salen del servidor únicamente con enlace loopback y petición de `localhost` / `127.0.0.1`; se rechazan IPs de red y proxies; `OFFICECREW_TERMINAL=0` lo desactiva para siempre
- **Advertencia sobre aprobaciones y mensajes** — cualquier programa de esta máquina que alcance `http://localhost:8181` (incluido un agente en ejecución) puede aprobar solicitudes o dejar mensajes; en equipos compartidos o con agentes sin supervisión, no instales esos plugins o usa `OFFICECREW_MENSAGENS=0`
- **Timelapse y estadísticas** — guarda solo resúmenes de una línea, estados, títulos y uso de la cuenta ya visibles en pantalla, sin correos, comandos completos ni conversaciones, borrados a los 7 días; «Mi día» conserva cifras agregadas 30 días
- **Móvil con login (opcional)** — existe solo tras `npm run remote:setup`: HTTPS, usuario/contraseña con hash scrypt y cookie firmada, permisos por `OFFICECREW_REMOTE_ALLOW`; la clave de la CA nunca sale de la máquina
- **World (apagado por defecto)** — exige `OFFICECREW_WORLD=1` y `OFFICECREW_WORLD_URL`; la lista cerrada de campos que pueden salir está en [privacidade.md](../../docs/world/privacidade.md)
- **Sin telemetría, solo comprobación de versión** — una petición anónima cada 6 horas a la API pública de releases de GitHub (sin datos de sesión ni token); `OFFICECREW_UPDATE_CHECK=0` la desactiva

## Cómo funciona

```text
Archivos / bases de sesión locales (solo lectura)
  ├─ WorkBuddy / Codex / Claude Code / Cursor / TRAE CN / Doubao Work / DeepSeek
  └─ base de datos y archivos a 200 ms + sondeo de uso cada 5 minutos
        ↓
  server/sources/  entrada unificada, nombres, salas, máquina de estados,
                   tokens / tiempo de trabajo / créditos, totales propios y subagentes
        ↓
  server/model/office.ts  instantánea de la oficina (salas, mesas, personajes, actividad, estadísticas)
        ↓  SSE /api/stream
  client/  oficina de píxeles, panel de detalles, clasificaciones, calendario, simulación social
```

### Estructura del código

| Directorio | Contenido |
|---|---|
| `shared/` | Tipos del protocolo, utilidades comunes, textos de actividades, cuatro diccionarios, protocolo World |
| `server/` | Servidor HTTP + SSE en Node puro, siete fuentes, modelo de oficina, instaladores |
| `client/src/art` | Pixel art generada por código (personajes, muebles, suelos, paredes) |
| `client/src/world` | Simulación de la oficina en canvas, esperas de shell, encuentros sociales, ciudad y visitas |
| `client/src/ui` | Barra superior, barra lateral, panel de detalles, ajustes, ayuda, clasificaciones |
| `scripts/` | Compilación, Docker, instaladores, capturas y verificación de marca |
| `mod/`, `.claude-plugin/` | Plugins de Claude Code y manifiesto del marketplace |
| `electron/` | Envoltorio de escritorio |

### Principales rutas de la API

| Ruta | Descripción |
|---|---|
| `GET /api/stream` | SSE con eventos `snapshot`, `feed` y `notice` |
| `GET /api/snapshot` | Estado actual de la oficina |
| `GET /api/agents/:id` | Detalles del agente con hasta 200 actividades |
| `GET /api/agents/:id/terminal` | Terminal SSE (`init` / `append`); solo local |
| `PUT` / `DELETE /api/agents/:id/character` | Editar personaje / volver al azar; solo local |
| `GET /api/sessions/recent` | Sesiones de los últimos 7 días; `/api/sessions/:cuenta/:sessionId/terminal` para la transcripción |
| `GET /api/stats?day=YYYY-MM-DD`, `/api/stats/days` | Estadísticas «Mi día» y días registrados |
| `GET /api/timeline/days`, `/api/timeline/:day` | Días del timelapse y JSONL gzip del día |
| `GET /api/health` | Versión, demo, Docker, terminal, aprobaciones, mensajes, fuentes y uso |
| `POST /api/demo` | `{"enabled": true \| false}` activa o desactiva agentes simulados |
| `POST /api/rooms/rename` | Renombrar sala (`rooms.json`); solo local |
| `GET /api/mod/summary` | Resumen para el plugin de Claude Code (versión, agentes, quién te necesita) |
| `/api/permissions…`, `/api/messages…`, `/api/mod/inbox…` | Aprobaciones y mensajes desde la oficina; solo local |
| `/api/codex/events`, `/api/codex/bridge/poll`, `/ack` | Hooks de Codex y puente de mensajes en Docker |
| `/api/world/*` | Estado de World, pausar/reanudar/salir, último uplink, cuenta y exportación (solo puerto local) |

Más detalles en [`server/README.md`](../../server/README.md).

## Configuración rápida

Todas las variables usan el prefijo `OFFICECREW_` y pueden ir en `.env`; las carpetas editadas en Ajustes se escriben en `~/.officecrew/paths.json`, y las variables de entorno tienen prioridad. Documentación completa en [`server/README.md`](../../server/README.md).

### Escucha y seguridad

| Variable | Valor por defecto | Finalidad |
|---|---|---|
| `OFFICECREW_PORT` / `OFFICECREW_HOST` | `8181` / `127.0.0.1` | Puerto e interfaz; no-loopback desactiva terminal y mensajes |
| `OFFICECREW_BIND` | Compose: `127.0.0.1` | Solo Docker: interfaz del host; terminal solo en loopback |
| `OFFICECREW_ALLOWED_HOSTS` | — | Nombres extra de `Host`/`Origin` aceptados (separados por coma) |
| `OFFICECREW_TERMINAL` | activo (solo local) | `0` desactiva terminal, aprobaciones y mensajes |
| `OFFICECREW_MENSAGENS` | sigue a terminal | `0` desactiva solo mensajes desde la oficina |
| `OFFICECREW_PTY` | apagado | `1` activa terminal interactivo (solo local, no en Docker) |
| `OFFICECREW_PERMISSION_TIMEOUT` | `300` | Segundos que el hook espera respuesta de la oficina (5–1800) |
| `OFFICECREW_REMOTE_ALLOW` | `permissions` | Acciones permitidas en el móvil: `permissions` / `messages` / `terminal` / `spawn` / `none` |
| `OFFICECREW_REMOTE_USER` / `OFFICECREW_REMOTE_PASSWORD_HASH` | — | Usuario y hash scrypt de la contraseña escritos por `remote:setup` |
| `OFFICECREW_REMOTE_PORT` / `OFFICECREW_REMOTE_BIND` | generado por `remote:setup` | Puerto HTTPS y enlace del móvil |

### Carpetas y ventanas de las siete herramientas

| Variable | Valor por defecto | Finalidad |
|---|---|---|
| `OFFICECREW_WORKBUDDY_DIR` / `OFFICECREW_WORKBUDDY_DAYS` | `~/.workbuddy` / `30` | Raíz de datos y ventana de días de WorkBuddy |
| `OFFICECREW_CLAUDE_DIRS` / `OFFICECREW_CLAUDE_DAYS` | auto / `30` | Carpetas de cuentas Claude Code (separadas por coma) y días |
| `OFFICECREW_CODEX_DIRS` / `OFFICECREW_CODEX_DAYS` | auto / `30` | Carpetas de cuentas Codex y días |
| `OFFICECREW_CURSOR_DIR` / `OFFICECREW_CURSOR_DAYS` | defecto de plataforma / `30` | Raíz de datos y días de Cursor |
| `OFFICECREW_TRAE_DIR` / `OFFICECREW_TRAE_DAYS` | `~/.trae-cn` / `30` | Raíz de datos y días de TRAE CN |
| `OFFICECREW_TRAE_EVENTS` / `OFFICECREW_TRAE_WORKSPACES` | `~/.officecrew/trae-events` / defecto de plataforma | Eventos de hooks y workspaceStorage de TRAE |
| `OFFICECREW_DOUBAO_DIR` / `OFFICECREW_DOUBAO_DAYS` | defecto de plataforma / `30` | Raíz de datos y días de Doubao Work |
| `OFFICECREW_DEEPSEEK_DIR` / `OFFICECREW_DEEPSEEK_DAYS` | `~/.dsh` / `30` | Raíz de datos y días de DeepSeek (`DSH_HOME` también cuenta) |
| `OFFICECREW_ACCOUNTS` | — | JSON para personalizar nombres, letras y colores de cuentas |

### Funciones y apariencia

| Variable | Valor por defecto | Finalidad |
|---|---|---|
| `OFFICECREW_DATA_DIR` | `~/.officecrew` (Docker: `/data`) | Estado propio (nombres, timelapse, estadísticas, `paths.json`) |
| `OFFICECREW_USAGE_DIR` | `~/.officecrew/usage` (Docker: `/usage`) | Archivos de uso escritos por el tap o el plugin |
| `OFFICECREW_TIMELINE` | activo | `0` desactiva grabación del timelapse |
| `OFFICECREW_LANG` | idioma del sistema | Idioma del texto del servidor: `zh-CN` / `en` / `pt-BR` / `es` / `fr` |
| `OFFICECREW_DEMO` | apagado | `1` inicia en modo Demo |
| `OFFICECREW_CODEX` | activo | `0` desactiva la fuente Codex |
| `OFFICECREW_CODEX_BIN` / `OFFICECREW_CLAUDE_BIN` | `codex` / `claude` en PATH | Ejecutables para mensajes y terminal interactivo |
| `OFFICECREW_WHISPER_BIN` / `OFFICECREW_FFMPEG_BIN` | auto | Ejecutables para dictado |
| `OFFICECREW_UPDATE_CHECK` | activo | `0` desactiva la comprobación cada 6 h |
| `OFFICECREW_WORLD` / `OFFICECREW_WORLD_URL` | apagado / — | Requiere `1` más una URL `https://` o `wss://` |
| `OFFICECREW_WORLD_DEV` | apagado | `1` permite servidor World local sin TLS |
| `OFFICECREW_IN_DOCKER` | auto (`/.dockerenv`) | `1` indica PIDs del host, sin comprobación de proceso |

## Desarrollo y verificación

```bash
npm run verify      # typecheck + i18n:check + brand:check + test + build
npm test            # 2103 passed (198 archivos de prueba, 2 skipped)
npm run i18n:check  # 3142/3142 claves en en / es / fr / pt-BR
npm run brand:check # marca, enlaces relativos, bitmaps de la barra y archivos legados
npm run build       # compila dist/
```

- Todo texto visible pasa por `tr('中文原文')`; `npm run i18n:check` exige paridad de las cuatro traducciones.
- `npm run brand:check` audita 216 archivos de código/build, la marca pixelada de la barra, los cinco README, los nombres de las siete herramientas y todos los enlaces relativos.
- CI en `.github/workflows/ci.yml`, instala Node según `.nvmrc` y ejecuta typecheck, i18n:check, test, build y brand:check en ese orden.

## Solución de problemas

<details>
<summary><b>La página no abre o aparece «capacidad de ejecución caducada»</b></summary>

Comprueba que `npm run build` se ejecutó y el servicio está activo. Al iniciar desde un sandbox de IA puede heredarse una credencial temporal; usa `./start-clean.sh` con doble fork + setsid externo. En caso de conflicto de puerto, `OFFICECREW_PORT=8182 npm start`. Registros en `~/.officecrew/standalone.log` (Docker: `npm run docker:logs`).

</details>

<details>
<summary><b>La oficina está vacía</b></summary>

Solo aparecen sesiones abiertas en los últimos 30 días. Revisa `http://localhost:8181/api/health` (`sources`) y la insignia «Encontrado» en Ajustes › Carpetas de herramientas; si la carpeta no se detectó, define `OFFICECREW_*_DIR` / `OFFICECREW_*_DIRS`.

</details>

<details>
<summary><b>El uso muestra 0 tokens</b></summary>

Esa fuente no expone uso por petición (por ejemplo, los transcripts de TRAE CN están cifrados). Sin estimación por diseño — consulta la tabla de herramientas.

</details>

<details>
<summary><b>Terminal, mensajes o aprobaciones aparecen en gris</b></summary>

El servidor escucha fuera de loopback o con `OFFICECREW_TERMINAL=0`. Es un bloqueo de seguridad: vincula `127.0.0.1` y abre `http://localhost:8181`. Se rechazan IPs de red, nombres de `OFFICECREW_ALLOWED_HOSTS` y proxies.

</details>

<details>
<summary><b>El plugin no carga, o no llegan aprobaciones ni mensajes</b></summary>

Ejecuta `npm run mod:status`: muestra la versión de Claude Code (>= 2.1.287) y el estado por cuenta. En sesiones abiertas antes de instalar, `/reload-plugins` o vuelve a abrirlas. `"disableAllHooks": true` o `claude --safe-mode` bloquean los plugins. Instalación antigua: `npm run hooks:status`; los hooks de Codex requieren aprobación en `/hooks` y se comprueban con `npm run codex:status`.

</details>

<details>
<summary><b>«El puerto 8181 ya está en uso»</b></summary>

Otro Pixel Crew (Node o Docker) ya está en marcha. Deténlo (`npm run docker:down` o Ctrl+C en la terminal original) o usa otro puerto: `OFFICECREW_PORT=4848 npm start` / `OFFICECREW_PORT=4848 npm run docker:up`.

</details>

<details>
<summary><b>No abre en el móvil</b></summary>

Ejecuta `npm run remote:setup` para crear el puerto HTTPS con login y recrea el contenedor (`npm run docker:up -- --no-build`). Mantén el móvil en la misma Wi-Fi y abre el puerto en el cortafuegos. `npm run remote:mdns` anuncia `https://<name>.local`; también funciona por IP.

</details>

<details>
<summary><b>En Docker faltan sesiones o una sesión cerrada permanece</b></summary>

Comprueba que `npm run docker:up` montó los directorios (`docker-compose.override.yml`) y que `OFFICECREW_BIND` es `127.0.0.1`. En macOS, las carpetas fuera de `/Users` deben compartirse en Docker Desktop › Settings › Resources › File sharing. Una sesión cerrada a la fuerza puede quedar en Docker porque el contenedor no comprueba PIDs del host; con Node (`npm start`) sí se comprueba.

</details>

<details>
<summary><b>La sala asignada parece incorrecta</b></summary>

Las salas usan coincidencia de ruta más larga sobre `cwd` / `space_id` / `project_roots` reales. Arrastra la sesión al proyecto correcto en Ajustes o apunta `OFFICECREW_*_DIRS` al directorio adecuado.

</details>

<details>
<summary><b>World no se enciende o rechaza un envío</b></summary>

Define `OFFICECREW_WORLD=1` y `OFFICECREW_WORLD_URL` en `https://` o `wss://`; para servidor local, `OFFICECREW_WORLD_DEV=1` con `http://127.0.0.1:<puerto>` o `http://host.docker.internal:<puerto>`. La cuenta debe estar aprobada y con personaje creado; la tarjeta «Tu edificio» muestra el motivo exacto (mantenimiento, versión antigua, baneo, otro dispositivo, no verificado).

</details>

<details>
<summary><b>npm install falla por versión de Node</b></summary>

Requiere Node >= 22.15 (recomendado 22.23.2 de `.nvmrc`) para `node:sqlite` y `zstdCompressSync` estables.

</details>

<details>
<summary><b>Falta una traducción en la interfaz</b></summary>

Ejecuta `npm run i18n:check` para localizar claves ausentes; los textos visibles nuevos deben pasar por `tr('中文原文')` y contar con las cuatro traducciones.

</details>

<details>
<summary><b>Quiero empezar desde cero</b></summary>

`npm run docker:down`, luego `docker volume rm officecrew_officecrew-data` (borra nombres y estadísticas) y `npm run docker:up`. En modo Node, detén el servicio y elimina `~/.officecrew`.

</details>

## Aviso legal

Pixel Crew es un proyecto independiente, **sin afiliación, patrocinio ni respaldo de Anthropic, OpenAI, Tencent, Cursor, TRAE, ByteDance, DeepSeek ni de ningún otro proveedor**. Los nombres de herramientas se usan solo para describir compatibilidad y pertenecen a sus respectivos titulares.

Para mostrar a los agentes, Pixel Crew lee únicamente los archivos de sesión locales que esas herramientas escriben (algunos formatos no están documentados y pueden cambiar tras una actualización). Aparte de los plugins y capacidades interactivas opcionales descritos arriba, el proyecto no modifica datos de sesión; la vida social, las monedas y los rasgos de personalidad son una simulación visual en el navegador, sin efecto sobre agentes reales.

## Créditos y licencia

**Pixel Crew se apoya en hombros de gigantes.** Este es un fork modificado independiente de OfficeCrew, de musenli (Apache-2.0), derivado a su vez de Habblaud, de Márcio Junior (MIT). El proyecto original creó la oficina de píxeles, la simulación social, el terminal y la base multiherramienta; Pixel Crew reescribe **WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work y DeepSeek** en una capa unificada de entrada, uso y sincronización en tiempo real, y añade proveedores de historial y clasificaciones diarias para las siete.

- Se conservan íntegros `LICENSE` (Apache-2.0), `NOTICE` y las atribuciones de terceros en `licenses/` (xterm.js, Pixelify Sans)
- Cada archivo modificado incluye el aviso `Modified 2026 by nebulac666 for Pixel Crew`; la lista completa está en [MODIFICATIONS.md](../../docs/MODIFICATIONS.md)
- Los identificadores internos (`OFFICECREW_*`, nombre del servicio Docker, plugins y `~/.officecrew`) se mantienen por compatibilidad; Pixel Crew es un proyecto independiente, sin vínculo con los autores originales

<p align="center">
  <sub>Hecho para quienes quieren ver qué están haciendo realmente sus agentes.</sub>
</p>
