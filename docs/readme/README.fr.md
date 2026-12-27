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

## Pourquoi Pixel Crew

Quand WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work et DeepSeek tournent en même temps, que vous déléguez des tâches et quittez l'écran dix minutes — **qui a terminé, qui est bloqué, qui attend votre réponse et où sont passés les tokens d'hier** obligeait à fouiller terminals et bases de données.

Pixel Crew lit uniquement les fichiers de session locaux que ces outils écrivent déjà et les transforme en un **tableau de bord vivant et spatial** : chaque projet réel est une salle, chaque session un personnage nommé qui tape, lève la main et fait des pauses. Aucun plugin, aucune modification des sessions, **écoute par défaut sur `127.0.0.1` uniquement**.

## Démarrez en 60 secondes

**Prérequis** : Node.js ≥ 22.15 (`node:sqlite` intégré), macOS / Linux / Windows et au moins un des outils ci-dessus utilisé localement.

```bash
git clone https://github.com/nebulac666/pixel-crew.git
cd pixel-crew
npm install
npm run build
./start-clean.sh
```

Ouvrez **<http://127.0.0.1:8181>**.

- `./start-clean.sh` nettoie les variables temporaires injectées par le sandbox, idéal depuis un outil IA en sandbox ; pour détacher le service du terminal, lancez-le avec un double fork + setsid. `npm start` fonctionne aussi.
- Docker : `npm run docker:up` (monte uniquement les répertoires détectés, en lecture seule).
- Aucune session réelle ? `OFFICECREW_DEMO=1 npm run dev` affiche des données simulées.

## Ce que vous voyez

- **Sept outils, une seule règle** — WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work et DeepSeek partagent la même fenêtre de 30 jours, nomenclature, salons, machine à états, synchronisation en direct et calendrier d'historique
- **Un compte de tokens exact** — somme par requête de `input + output + cache_read_input + cache_creation_input` (cache inclus), regroupée par jour local sur 30 jours / 7 jours / aujourd'hui
- **La salle totalise le vrai projet** — l'usage de la salle agrège **toutes les sessions historiques** du `cwd`, y compris supprimées ou archivées ; le détail sépare « soi » et « sous-agents »
- **Classement quotidien et fainéants** — quatre classements (tokens historiques, temps historique, tokens du jour, temps du jour) + « fainéants du jour », médailles pour les trois premiers
- **Vraiment en direct** — DB watch 200 ms + file watch + rafraîchissement des usages toutes les 5 minutes ; créer / supprimer / archiver / renommer / déplacer se synchronise aussitôt, sans personnage fantôme
- **Aucune estimation** — les sources sans tokens lisibles restent à 0 ; l'interface existe en Français, English, 简体中文, Português et Español avec 3142/3142 clés vérifiées par tests

## Définitions des données, sans ambiguïté

| Métrique | Définition |
|---|---|
| `token` | Par requête : `input + output + cache_read_input + cache_creation_input`, dédupliqué par `message.id` |
| Temps de travail | Activités réelles adjacentes ≤ 30 min fusionnées en une plage, cumulées ; affiché avec les tokens sous forme « historique Xm · aujourd'hui Ym » |
| Début d'inactivité | À partir de la **fin du dernier travail** (`lastWorkEndAt`), pas de la création de session ; attendre des collègues compte encore comme travail |
| Consommation de crédits | Depuis `session_usage.credit_json` par heure de requête en jours locaux, affichée dans la barre supérieure |
| Attribution de salle | Correspondance du plus long chemin dans `cwd` / `space_id` / `project_roots` ; déplacer une session déplace le personnage aussitôt |
| Cadence | 200 ms DB watch / file watch pour les sessions ; usage toutes les 5 minutes avec « actualisé il y a » en haut à droite |
| Inconnu = 0 | Sources sans tokens lisibles restent à 0 — jamais estimés |

## Outils pris en charge et limites réelles

| Outil | Entrée et synchronisation | Usage et historique |
|---|---|---|
| **WorkBuddy** | `workbuddy.db` + salons d'espace + noms d'automatisation, sessions de 30 jours | Tokens par requête, crédits, machine à états réelle, sous-agents, terminal en lecture seule |
| **Codex** | rollouts `~/.codex` + plus longue correspondance `project_roots` | Tokens par requête (cache inclus), attribution parent/enfant, temps de travail, classement |
| **Claude Code** | `~/.claude/projects` + titres personnalisés, sessions de 30 jours | Tokens par requête (cache inclus), demandes de permission, sous-agents, terminal en lecture seule |
| **Cursor** | `~/.cursor/projects/<slug>/agent-transcripts` | Tokens et temps de travail par requête via JSONL |
| **TRAE CN** | sessions et espaces de travail `~/.trae-cn` | `session_memory` + command-execution + hooks ; transcriptions chiffrées restent à 0, jamais estimées |
| **Doubao Work** | répertoires de sessions `Application Support/DoubaoWork` | `trajectory.jsonl` : tokens et temps de travail par requête |
| **DeepSeek** | répertoires de sessions `~/.dsh` (zstd) | `session.v4.jsonl.zstd` : tokens et temps de travail par requête |

> Les répertoires CLI indépendants hors de ces sept outils (comme `~/.workbuddy-cli`, `~/.trae-cli`, `~/.doubao-cli`) sont également pris en charge s'ils sont distincts, afin d'éviter les doublons.
>
> **Limites honnêtes** : Cursor, TRAE CN, Doubao Work et DeepSeek sont en lecture seule — pas de messagerie bidirectionnelle, d'approbation de permissions, d'états waiting-shell fins ni de personnages dédiés aux sous-agents ; les transcriptions TRAE CN sont chiffrées et les tokens restent à 0 ; la consommation de crédits n'existe que pour WorkBuddy.

## Pour aller plus loin

- **Clic sur un personnage / une salle** : appels d'outils, conversation, détail d'usage (soi / sous-agents), heure de début
- **Classement quotidien** : quatre listes + fainéants du jour, médailles pour le top 3, clic direct vers le détail
- **Envoyer des messages / approuver des permissions** : loopback uniquement ; Codex via `codex queue`, Claude Code via `npm run mod:install`
- **Thèmes et replay** : thèmes saisonniers, jour/nuit et timelapse de la journée
- **Langue de l'interface** : Français / English / 简体中文 / Português / Español dans les Paramètres

## Confidentialité et sécurité

- **Facts locaux uniquement** : fichiers de session et bases locales ; ni lecture d'identifiants, ni envoi vers l'extérieur
- **Local par défaut** : exposer le port désactive automatiquement terminal, approbations et messages
- **Masquage avant affichage** : tokens, clés, JWT et mots de passe d'URL deviennent `***` avant d'atteindre le navigateur
- **World désactivé par défaut** : aucun octet ne sort sans `OFFICECREW_WORLD=1` et `OFFICECREW_WORLD_URL`

## Configuration rapide

Toutes les variables utilisent le préfixe `OFFICECREW_` et peuvent figurer dans `.env` :

| Variable | Défaut | Rôle |
|---|---|---|
| `OFFICECREW_PORT` / `OFFICECREW_HOST` | `8181` / `127.0.0.1` | Port et adresse d'écoute |
| `OFFICECREW_DATA_DIR` | `~/.officecrew` | Données propres (noms, replay, statistiques quotidiennes) |
| `OFFICECREW_WORKBUDDY_DAYS` / `*_DAYS` | `30` | Fenêtre d'historique par outil |
| `OFFICECREW_CLAUDE_DIRS` / `OFFICECREW_CODEX_DIRS` | auto | Répertoires de comptes séparés par virgule |
| `OFFICECREW_WORKBUDDY_DIR` | `~/.workbuddy` | Racine des données WorkBuddy |
| `OFFICECREW_TRAE_DIR` | selon plateforme | Racine des données TRAE CN |
| `OFFICECREW_DOUBAO_DIR` | selon plateforme | Racine des données Doubao Work |
| `OFFICECREW_DEEPSEEK_DIR` | selon plateforme | Racine des données DeepSeek |
| `OFFICECREW_CURSOR_DIR` | selon plateforme | Racine des données Cursor |
| `OFFICECREW_LANG` | suit le système | `zh-CN` / `en` / `pt-BR` / `es` / `fr` |
| `OFFICECREW_TERMINAL` | `1` (localhost seul) | `0` désactive terminal et messages |
| `OFFICECREW_WORLD` | `0` | `1` active World (nécessite `OFFICECREW_WORLD_URL`) |

Options historiques archivées dans le [dépôt OfficeCrew d'origine](https://github.com/musenli-agent/officecrew).

## Développement et vérification

```bash
npm run verify     # typecheck + i18n:check + brand:check + test + build
npm test           # 2103 réussis, 198 fichiers, 0 échec
npm run i18n:check # 3142/3142 clés dans en / es / fr / pt-BR
npm run build      # compile dist/
```

Serveur `server/` (modules natifs Node, zéro dépendance d'exécution), client `client/`, protocole partagé `shared/`. `npm run brand:check` empêche les régressions de marque, y compris le logo pixelé de la barre supérieure et les ressources graphiques.

## Crédits et licence

**Pixel Crew se tient sur les épaules de géants.** Ce projet est un fork indépendant modifié de [OfficeCrew](https://github.com/musenli-agent/officecrew) par musenli (Apache-2.0), lui-même issu de [Habblaud](https://github.com/marmottajr/habblaud) par Márcio Junior (MIT). Le projet d'origine a créé le bureau pixelé, la simulation sociale, le terminal et le cadre multi-outils ; Pixel Crew réécrit **WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work et DeepSeek** dans une couche unifiée d'admission, d'usage et de synchronisation en direct, et ajoute des history providers et classements quotidiens pour les sept.

- `LICENSE` (Apache-2.0), `NOTICE` et `licenses/` (xterm.js, Pixelify Sans) sont conservés intégralement
- Chaque fichier modifié porte la mention `Modified 2026 by nebulac666 for Pixel Crew` ; liste complète dans [MODIFICATIONS.md](../MODIFICATIONS.md)
- Les identifiants internes (`officecrew`, `OFFICECREW_*`, nom du service Docker) sont conservés pour compatibilité ; Pixel Crew est un projet indépendant, sans lien avec les auteurs originaux

<p align="center">
  <sub>Built for people who want to see what their agents are actually doing.</sub>
</p>
