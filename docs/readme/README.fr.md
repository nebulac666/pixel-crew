<!-- Modified 2026 by nebulac666 for Pixel Crew. Based on OfficeCrew by musenli (Apache-2.0); see NOTICE and docs/MODIFICATIONS.md. -->

<p align="center">
  <img src="../../client/public/assets/brand/logo-mark@4x.png" width="104" alt="Logo de Pixel Crew : un petit immeuble en pixel art" />
</p>

<h1 align="center">Pixel Crew</h1>

<p align="center">
  <strong>Vos agents IA ne devraient pas se cacher dans les terminaux.</strong><br />
  Réunissez <b>WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work et DeepSeek</b> dans un même bureau pixelisé en direct —<br />
  voyez qui code, qui attend votre décision, qui lance des sous-agents et qui a traîné aujourd'hui.
</p>

<p align="center">
  <a href="../../README.md">简体中文</a> · <a href="README.en.md">English</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.es.md">Español</a> · <b>Français</b>
</p>

<p align="center">
  <img alt="Node.js 22.15+" src="https://img.shields.io/badge/node-%E2%89%A522.15-5fa04e?logo=node.js&logoColor=white" />
  <img alt="Zéro dépendance d'exécution" src="https://img.shields.io/badge/d%C3%A9pendances%20runtime-0-f08a3c" />
  <img alt="Sept outils unifiés" src="https://img.shields.io/badge/unifi%C3%A9-7%20outils-8e44ad" />
  <img alt="Licence Apache-2.0" src="https://img.shields.io/badge/license-Apache--2.0-blue" />
</p>

<p align="center">
  <img src="../screenshots/overview.png" width="860" alt="Vue d'ensemble du bureau Pixel Crew : marque PixelCrew dans la barre supérieure, liste des projets et agents à gauche, salles associées aux projets réels avec des personnages qui tapent, attendent et se reposent" />
</p>

<p align="center">
  <img src="../screenshots/office.gif" width="860" alt="Animation du bureau Pixel Crew : personnages tapant à leur bureau, sous-agents portant le badge SUB et bulles affichant les appels d'outils en direct" />
</p>

---

## Sommaire

- [Pourquoi Pixel Crew](#pourquoi-pixel-crew)
- [Installation](#installation)
- [Intégrations optionnelles](#intégrations-optionnelles)
- [Ce que vous voyez](#ce-que-vous-voyez)
- [Interagir depuis le bureau](#interagir-depuis-le-bureau)
- [Définitions des données, sans ambiguïté](#définitions-des-données-sans-ambiguïté)
- [Outils pris en charge et limites réelles](#outils-pris-en-charge-et-limites-réelles)
- [Pour aller plus loin](#pour-aller-plus-loin)
- [Confidentialité et sécurité](#confidentialité-et-sécurité)
- [Comment ça fonctionne](#comment-ça-fonctionne)
- [Configuration rapide](#configuration-rapide)
- [Développement et vérification](#développement-et-vérification)
- [Dépannage](#dépannage)
- [Crédits et licence](#crédits-et-licence)

## Pourquoi Pixel Crew

Quand WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work et DeepSeek tournent en même temps, que vous déléguez des tâches et quittez l'écran dix minutes — **qui a terminé, qui est bloqué, qui attend votre réponse et où sont passés les tokens d'hier** obligeait à fouiller terminals et bases de données.

Pixel Crew lit uniquement les fichiers de session locaux que ces outils écrivent déjà et les transforme en un **tableau de bord vivant et spatial** : chaque projet réel est une salle, chaque session un personnage nommé qui tape, lève la main et fait des pauses. Aucun plugin, aucune modification des sessions, **écoute par défaut sur `127.0.0.1` uniquement**.

## Installation

### Prérequis

- **Node.js >= 22.15** (`node:sqlite` et `zstdCompressSync` intégrés ; 22.23.2 de `.nvmrc` recommandé)
- macOS / Linux / Windows, avec au moins un des sept outils utilisé localement
- Zéro dépendance d'exécution (le serveur n'utilise que les modules natifs de Node)

### Démarrez en 60 secondes

```bash
git clone https://github.com/nebulac666/pixel-crew.git
cd pixel-crew
npm install
npm run build
./start-clean.sh
```

Ouvrez **<http://127.0.0.1:8181>**.

### Façons de démarrer

| Façon | Commande | Quand l'utiliser |
|---|---|---|
| Environnement sandbox | `./start-clean.sh` | Efface `NODE_OPTIONS` et les identifiants temporaires du sandbox pour un accès réel aux fichiers |
| Démarrage normal | `npm start` | Déjà compilé, sans injection sandbox |
| Développement | `npm run dev` | Redémarre au changement de code |
| Mode démo | `OFFICECREW_DEMO=1 npm run dev` | Aperçu avec sessions simulées si aucune session réelle n'existe |
| Docker | `npm run docker:up` | Monte uniquement les répertoires détectés, en lecture seule ; `npm run docker:down` arrête, `npm run docker:logs` suit les logs |
| Bureau (expérimental) | `npm run electron:dev` | Wrapper Electron ; commandes de packaging dans `package.json` |

Pour garder le service **détaché du terminal** dans un outil IA avec sandbox, enveloppez `start-clean.sh` avec un double fork + setsid externe ; le script ne fait qu'effacer l'environnement puis `exec`.

### Mettre à jour et désinstaller

```bash
git pull
npm install
npm run build
# Redémarrez le service ; les données dans ~/.officecrew sont conservées
```

Paramètres > À propos vérifie les nouvelles versions toutes les 6 heures (`OFFICECREW_UPDATE_CHECK=0` désactive). Pour désinstaller, arrêtez le service, lancez les commandes `mod:uninstall` / `hooks:uninstall` / `usage:uninstall` / `codex:uninstall` utilisées puis supprimez le dossier du projet. `~/.officecrew` contient les noms, le timelapse et les statistiques quotidiennes ; ne le supprimez que si vous voulez effacer ces données.

## Intégrations optionnelles

Les sept outils fonctionnent sans rien installer. Ces compléments sont facultatifs et n'écrivent que des fichiers locaux :

| Commande | Rôle |
|---|---|
| `npm run mod:install` | Installe le plugin Pixel Crew pour les comptes Claude Code (rappels d'usage, `/officecrew`, approbation de permissions et messages) ; `mod:status`, `mod:uninstall` |
| `npm run usage:install` | Branche statusline pour capturer l'usage 5 heures et hebdomadaire en temps réel ; `usage:status`, `usage:uninstall` |
| `npm run hooks:install` | Installe les hooks PermissionRequest et notifications pour approuver/refuser depuis le bureau ; `hooks:status`, `hooks:uninstall` |
| `npm run codex:install` | Installe l'intégration Codex ; `npm run codex:bridge` relaie les messages sous Docker (`codex queue`) ; `codex:status`, `codex:uninstall` |
| `npm run remote:setup` | Configure un second port avec login et HTTPS pour l'accès mobile sur le LAN ; `npm run remote:mdns` annonce l'adresse |

## Ce que vous voyez

- **Sept outils, une seule règle** — WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work et DeepSeek partagent la même fenêtre de 30 jours, nomenclature, salles, machine à états, synchronisation en direct et calendrier d'historique
- **États des personnages** — en train d'écrire (outils en cours), en attente d'approbation (main levée), en attente de collègues, inactif (salon), hors ligne ; les bulles montrent l'outil actuel et la raison de l'attente, les sous-agents portent le badge `SUB`
- **Salles et bureaux** — chaque `cwd` / espace réel est une salle ; glissez une session vers un autre projet et le personnage déménage aussitôt ; renommer, supprimer et archiver se synchronisent sans personnage fantôme
- **Un compte de tokens exact** — somme par requête de `input + output + cache_read_input + cache_creation_input` (cache inclus), regroupée par jour local sur 30 jours / 7 jours / aujourd'hui
- **La salle totalise le vrai projet** — l'usage de la salle agrège **toutes les sessions historiques** du `cwd`, y compris supprimées ou archivées ; le détail sépare « soi » et « sous-agents »
- **Classement quotidien et fainéants** — tokens historiques, temps historique, tokens du jour, temps du jour + « fainéants du jour », médailles pour les trois premiers et clic direct vers le détail
- **Thèmes, jour/nuit et timelapse** — thèmes saisonniers, éclairage diurne et nocturne, enregistrement du timelapse du jour (`OFFICECREW_TIMELINE=0` le désactive) ; effets sonores optionnels
- **GitHub dans le bureau** — lit les événements GitHub locaux et affiche les PR fusionnées ou CI en échec en bannières et avis de bureau
- **Vraiment en direct** — DB watch 200 ms + file watch + interrogation d'usage toutes les 5 minutes ; créer / supprimer / archiver / renommer / déplacer se synchronise aussitôt
- **Aucune estimation** — les sources sans tokens lisibles restent à 0 ; l'interface existe en Français, English, 简体中文, Português et Español avec 3142/3142 clés vérifiées par tests

## Interagir depuis le bureau

Toute capacité qui **agit sur les sessions** (terminal, messages, approbation de permissions, éditeur de personnage, terminal interactif) n'est activée que lorsque le serveur écoute sur `127.0.0.1` et que `OFFICECREW_TERMINAL` n'est pas désactivé. Exposer le port au réseau les désactive toutes, sans possibilité de forcer leur réactivation.

- **Cliquer sur un personnage / une salle** — appels d'outils, conversation, détail d'usage (soi / sous-agents), heure de début
- **Terminal en lecture seule** — consultez les transcriptions de WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work et DeepSeek ; les secrets dans les commandes sont masqués avant d'atteindre le navigateur
- **Envoyer des messages / approuver des permissions** — loopback uniquement ; Codex via `codex queue`, Claude Code via `npm run mod:install` ou `hooks:install` ; `OFFICECREW_MENSAGENS=0` désactive uniquement les messages
- **Terminal interactif (désactivé par défaut)** — `OFFICECREW_PTY=1` permet de reprendre, créer et terminer des sessions Claude Code (local uniquement, hors Docker) ; `OFFICECREW_CLAUDE_BIN` choisit l'exécutable
- **Modifier un personnage** — nom affiché, lettre, couleur, traits et phrase fétiche, enregistrés dans `~/.officecrew/names.json`
- **Dictée** — le champ de saisie accepte la voix (nécessite Whisper / ffmpeg local ; `OFFICECREW_WHISPER_BIN`, `OFFICECREW_FFMPEG_BIN` si besoin)
- **Langue de l'interface** — Français / English / 简体中文 / Português / Español dans les Paramètres

## Définitions des données, sans ambiguïté

| Métrique | Définition |
|---|---|
| `token` | Somme de `input + output + cache_read_input + cache_creation_input` par requête, dédupliquée par `message.id` |
| Temps de travail | Activités réelles adjacentes avec un écart <= 30 min fusionnées en une plage, cumulées ; affiché sous forme « historique X min · aujourd'hui Y min » |
| Début d'inactivité | À partir de la **fin du dernier travail** (`lastWorkEndAt`), pas de la création de session ; attendre des collègues compte encore comme travail |
| Consommation de crédits | Depuis `session_usage.credit_json` par heure de requête en jours locaux, affichée dans la barre supérieure (WorkBuddy uniquement pour l'instant) |
| Attribution de salle | Correspondance du plus long chemin dans `cwd` / `space_id` / `project_roots` ; déplacer une session déplace le personnage aussitôt |
| Cadence | 200 ms DB watch / file watch pour les sessions ; usage toutes les 5 minutes avec « actualisé il y a » en haut à droite |
| Usage du forfait | Fenêtres 5 heures et hebdomadaires de Claude Code via statusline ou cache, marquées obsolètes après 30 min ; jamais inventées à 0 % |
| Inconnu = 0 | Sources sans tokens lisibles restent à 0 — jamais estimés |

## Outils pris en charge et limites réelles

| Outil | Entrée et synchronisation | Usage et historique |
|---|---|---|
| **WorkBuddy** | `workbuddy.db` + salons d'espace + noms d'automatisation, sessions de 30 jours | Tokens par requête, crédits, machine à états réelle, sous-agents, terminal en lecture seule |
| **Codex** | rollouts `~/.codex` + plus longue correspondance `project_roots` | Tokens par requête (cache inclus), regroupement parent/enfant, temps de travail, usage et classements |
| **Claude Code** | `~/.claude/projects` + titres personnalisés, sessions de 30 jours | Tokens par requête (cache inclus), demandes de permission, sous-agents, terminal en lecture seule |
| **Cursor** | `~/.cursor/projects/<slug>/agent-transcripts` | Tokens et temps de travail par requête via JSONL |
| **TRAE CN** | sessions et espaces de travail `~/.trae-cn` | `session_memory` + command-execution + hooks ; transcriptions chiffrées restent à 0, jamais estimées |
| **Doubao Work** | répertoires de sessions `Application Support/DoubaoWork` | `trajectory.jsonl` : tokens et temps de travail par requête |
| **DeepSeek** | répertoires de sessions `~/.dsh` (décompression zstd) | `session.v4.jsonl.zstd` : tokens et temps de travail par requête |

> Les répertoires CLI indépendants hors de ces sept outils (comme `~/.workbuddy-cli`, `~/.trae-cli`, `~/.doubao-cli`) sont également pris en charge s'ils sont distincts, afin d'éviter les doublons.
>
> **Limites honnêtes** : Cursor, TRAE CN, Doubao Work et DeepSeek sont en lecture seule — pas de messagerie bidirectionnelle, d'approbation de permissions, d'états waiting-shell fins ni de personnages dédiés aux sous-agents ; les transcriptions TRAE CN sont chiffrées et les tokens restent à 0 ; la consommation de crédits n'existe que pour WorkBuddy.

## Pour aller plus loin

- **Calendrier d'historique** — recherche par date sur 7 / 30 / 90 jours ou plage personnalisée ; index et livrables partagés entre les sept outils
- **Classement quotidien** — quatre listes + fainéants du jour, médailles pour le top 3, clic direct vers le détail
- **Thèmes et replay** — thèmes saisonniers, jour/nuit et lecture du timelapse de la journée
- **Paramètres > Afficher le bureau et les agents** — masquez des salles ou personnages précis (visuel, barre latérale, flux et compteurs ensemble, sans modifier les statistiques locales)
- **Paramètres > Dossiers des outils** — chemins réels avec badge « Trouvé » ; surcharge possible dans `~/.officecrew/paths.json`
- **Masquage avant affichage** — tokens, clés, JWT et mots de passe d'URL dans les commandes sont remplacés par `***`

## Confidentialité et sécurité

- **Facts locaux uniquement** — lit seulement les fichiers de session et bases locales ; **ni lecture d'identifiants, ni envoi vers l'extérieur**
- **Local par défaut** — exposer le port désactive automatiquement terminal, approbations et messages
- **Masquage avant affichage** — tokens, clés, JWT et mots de passe d'URL deviennent `***` avant d'atteindre le navigateur
- **Contrôle Host / Origin** — accepte uniquement `localhost`, `*.localhost`, les IP et les noms explicitement listés dans `OFFICECREW_ALLOWED_HOSTS`
- **Accès distant optionnel** — un second port avec login et HTTPS n'existe qu'après `npm run remote:setup` ; périmètre contrôlé par `OFFICECREW_REMOTE_ALLOW`
- **World désactivé par défaut** — sans `OFFICECREW_WORLD=1` et `OFFICECREW_WORLD_URL`, aucun octet ne quitte la machine ; la liste exacte des données pouvant sortir figure dans `docs/world/privacidade.md`

## Comment ça fonctionne

```text
Fichiers / bases locaux de session (lecture seule)
  ├─ WorkBuddy / Codex / Claude Code / Cursor / TRAE CN / Doubao Work / DeepSeek
  └─ DB watch 200 ms + file watch + interrogation d'usage toutes les 5 minutes
        ↓
  server/sources/  admission, noms, salles, machine à états,
                   tokens / temps / crédits, soi vs sous-agents
        ↓
  server/model/office.ts  instantané du bureau (salles, bureaux, personnages, activité, statistiques)
        ↓  SSE /api/stream
  client/  bureau pixelisé, détail, classements quotidiens, calendrier d'historique
```

- `server/` n'utilise que les modules natifs de Node (zéro dépendance d'exécution) ; `client/` est le frontend ; `shared/` contient le code commun et les dictionnaires.
- Les chemins sont gérés via `OFFICECREW_*_DIR` et les Paramètres ; `~/.officecrew` ne stocke que noms, timelapse, statistiques et surcharges de dossiers.
- Tout texte visible passe par `tr('中文原文')` ; `npm run i18n:check` garantit la parité des quatre traductions.

## Configuration rapide

Toutes les variables utilisent le préfixe `OFFICECREW_` et peuvent figurer dans `.env` ; les dossiers modifiés dans les Paramètres sont écrits dans `~/.officecrew/paths.json`, et les variables d'environnement priment. Documentation complète du serveur dans `server/README.md`.

### Écoute et sécurité

| Variable | Défaut | Rôle |
|---|---|---|
| `OFFICECREW_PORT` / `OFFICECREW_HOST` | `8181` / `127.0.0.1` | Port et adresse ; hors loopback désactive terminal et messages |
| `OFFICECREW_BIND` | Compose : `127.0.0.1` | Docker uniquement : interface hôte du port publié ; terminal seulement en loopback |
| `OFFICECREW_ALLOWED_HOSTS` | — | Noms supplémentaires acceptés dans `Host`/`Origin` (séparés par virgule) |
| `OFFICECREW_TERMINAL` | actif (local seul) | `0` désactive terminal, approbations et messages (impossible à réactiver si exposé) |
| `OFFICECREW_MENSAGENS` | suit le terminal | `0` désactive uniquement les messages depuis le bureau |
| `OFFICECREW_PTY` | désactivé | `1` active le terminal interactif (local seul, hors Docker) |
| `OFFICECREW_PERMISSION_TIMEOUT` | `300` | Secondes d'attente d'une réponse du bureau pour un hook (5–1800) |
| `OFFICECREW_REMOTE_ALLOW` | `permissions` | Actions autorisées depuis le mobile : `permissions` / `messages` / `terminal` / `spawn` / `none` |

### Dossiers et fenêtres des outils

| Variable | Défaut | Rôle |
|---|---|---|
| `OFFICECREW_WORKBUDDY_DIR` / `OFFICECREW_WORKBUDDY_DAYS` | `~/.workbuddy` / `30` | Racine des données et fenêtre en jours de WorkBuddy |
| `OFFICECREW_CLAUDE_DIRS` / `OFFICECREW_CLAUDE_DAYS` | auto / `30` | Dossiers de comptes (séparés par virgule) et jours de Claude Code |
| `OFFICECREW_CODEX_DIRS` / `OFFICECREW_CODEX_DAYS` | auto / `30` | Dossiers et jours de Codex |
| `OFFICECREW_CURSOR_DIR` / `OFFICECREW_CURSOR_DAYS` | selon plateforme / `30` | Racine et jours de Cursor |
| `OFFICECREW_TRAE_DIR` / `OFFICECREW_TRAE_DAYS` | `~/.trae-cn` / `30` | Racine et jours de TRAE CN |
| `OFFICECREW_TRAE_EVENTS` / `OFFICECREW_TRAE_WORKSPACES` | `~/.officecrew/trae-events` / auto | Événements de hook et workspaceStorage de TRAE |
| `OFFICECREW_DOUBAO_DIR` / `OFFICECREW_DOUBAO_DAYS` | selon plateforme / `30` | Racine et jours de Doubao Work |
| `OFFICECREW_DEEPSEEK_DIR` / `OFFICECREW_DEEPSEEK_DAYS` | `~/.dsh` / `30` | Racine et jours de DeepSeek (`DSH_HOME`accepté aussi) |
| `OFFICECREW_ACCOUNTS` | — | JSON pour personnaliser noms, lettres et couleurs des comptes |

### Fonctions et apparence

| Variable | Défaut | Rôle |
|---|---|---|
| `OFFICECREW_DATA_DIR` | `~/.officecrew` (Docker : `/data`) | Données propres (noms, timelapse, statistiques, `paths.json`) |
| `OFFICECREW_USAGE_DIR` | `~/.officecrew/usage` (Docker : `/usage`) | Dossier d'usage écrit par statusline ou mod |
| `OFFICECREW_TIMELINE` | actif | `0` désactive l'enregistrement du timelapse |
| `OFFICECREW_LANG` | suit le système | Langue du serveur : `zh-CN` / `en` / `pt-BR` / `es` / `fr` |
| `OFFICECREW_DEMO` | désactivé | `1` démarre en mode démo |
| `OFFICECREW_CODEX` | actif | `0` désactive la source Codex |
| `OFFICECREW_CODEX_BIN` / `OFFICECREW_CLAUDE_BIN` | `codex` / `claude` dans PATH | Exécutables pour les messages et le terminal interactif |
| `OFFICECREW_UPDATE_CHECK` | actif | `0` désactive la vérification de version toutes les 6 h |
| `OFFICECREW_WORLD` / `OFFICECREW_WORLD_URL` | désactivé / — | Nécessite `1` et une URL `https://` ou `wss://` pour activer World |
| `OFFICECREW_IN_DOCKER` | auto (`/.dockerenv`) | `1` indique des PID de l'hôte, sans vérification de PID |

## Développement et vérification

```bash
npm run verify      # typecheck + i18n:check + brand:check + test + build
npm test            # 2103 réussis (198 fichiers, 2 ignorés)
npm run i18n:check  # 3142/3142 clés dans en / es / fr / pt-BR
npm run brand:check # marque, liens relatifs, logo pixelisé et fichiers hérités
npm run build       # compile dist/
```

- Structure : `client/` frontend, `server/` serveur, `shared/` code commun et dictionnaires, `scripts/` build/installation/gates, `mod/` plugins Claude Code, `electron/` wrapper bureau, `docs/` documentation.
- Tout texte visible passe par `tr('中文原文')` ; `npm run brand:check` empêche les régressions de marque (logo pixelisé de la barre, READMEs en cinq langues, noms des sept outils et liens locaux).
- CI dans `.github/workflows/ci.yml` : installe Node selon `.nvmrc` puis exécute typecheck, i18n:check, test, build et brand:check dans cet ordre.

## Dépannage

| Symptôme | Cause et solution |
|---|---|
| La page ne s'ouvre pas | Vérifiez `npm run build` et le service actif ; testez un conflit de port avec `OFFICECREW_PORT=8182 npm start` ou consultez `~/.officecrew/standalone.log` |
| « execution capability expired » au démarrage | Identifiant temporaire hérité d'un outil IA avec sandbox ; utilisez `./start-clean.sh` avec double fork + setsid externe |
| Personnages d'un outil absents | Aucune session sur 30 jours ou dossier non détecté ; vérifiez le badge « Trouvé » dans Paramètres > Dossiers des outils ou définissez `OFFICECREW_*_DIR` |
| Terminal, messages ou approbations grisés | Serveur hors loopback (`OFFICECREW_HOST`/`OFFICECREW_BIND`) ou `OFFICECREW_TERMINAL=0` ; verrou de sécurité — revenez à `127.0.0.1` |
| Tokens à 0 | La source n'expose pas d'usage par requête (ex. TRAE CN chiffré) ; aucune estimation par principe — voir le tableau ci-dessus |
| Salle mal attribuée | Les salles utilisent le plus long chemin dans `cwd` / `space_id` / `project_roots` ; glissez la session vers le bon projet dans les Paramètres |
| Docker ne voit aucune session | Vérifiez que `npm run docker:up` a monté les dossiers et que `OFFICECREW_BIND` vaut `127.0.0.1` |
| `npm install` échoue sur la version de Node | Requiert Node >= 22.15 (22.23.2 de `.nvmrc` recommandé) pour `node:sqlite` et `zstdCompressSync` |
| Traduction manquante dans l'interface | Lancez `npm run i18n:check` pour trouver les clés absentes ; tout nouveau texte visible doit passer par `tr('中文原文')` avec quatre traductions |

## Crédits et licence

**Pixel Crew se tient sur les épaules de géants.** Ce projet est un fork indépendant modifié de OfficeCrew par musenli (Apache-2.0), lui-même issu de Habblaud par Márcio Junior (MIT). Le projet d'origine a créé le bureau pixelé, la simulation sociale, le terminal et le cadre multi-outils ; Pixel Crew réécrit **WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work et DeepSeek** dans une couche unifiée d'admission, d'usage et de synchronisation en direct, et ajoute des history providers et classements quotidiens pour les sept.

- `LICENSE` (Apache-2.0), `NOTICE` et `licenses/` (xterm.js, Pixelify Sans) sont conservés intégralement
- Chaque fichier modifié porte la mention `Modified 2026 by nebulac666 for Pixel Crew` ; liste complète dans [MODIFICATIONS.md](../MODIFICATIONS.md)
- Les identifiants internes (`OFFICECREW_*`, nom du service Docker, plugins et répertoire `~/.officecrew`) sont conservés pour compatibilité ; Pixel Crew est un projet indépendant, sans lien avec les auteurs originaux

<p align="center">
  <sub>Built for people who want to see what their agents are actually doing.</sub>
</p>
