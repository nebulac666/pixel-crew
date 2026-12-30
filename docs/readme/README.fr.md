<!-- Modified 2026 by nebulac666 for Pixel Crew. Based on OfficeCrew by musenli (Apache-2.0); see NOTICE and docs/MODIFICATIONS.md. -->

<p align="center">
  <img src="../../client/public/assets/brand/logo-mark@4x.png" width="104" alt="Logo de Pixel Crew : un immeuble de bureaux en pixel art" />
</p>

<h1 align="center">Pixel Crew</h1>

<p align="center">
  <b>Le bureau pixelé en direct de vos agents WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work et DeepSeek.</b><br />
  Chaque projet réel devient une salle, et chaque agent un personnage nommé qui montre en temps réel ce qu'il fait.
</p>

<p align="center"><a href="../../README.md">简体中文</a> · <a href="README.en.md">English</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.es.md">Español</a> · <b>Français</b></p>

<p align="center">
  <img alt="Node.js 22.15+" src="https://img.shields.io/badge/node-%E2%89%A522.15-5fa04e?logo=node.js&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-7-3178c6?logo=typescript&logoColor=white" />
  <img alt="Docker" src="https://img.shields.io/badge/Docker-ready-2496ed?logo=docker&logoColor=white" />
  <img alt="Zero runtime dependencies" src="https://img.shields.io/badge/runtime%20dependencies-0-f08a3c" />
  <img alt="Seven tools unified" src="https://img.shields.io/badge/unified-7%20tools-8e44ad" />
</p>

<p align="center">
  <img src="../../docs/screenshots/overview.png" width="860" alt="Vue d'ensemble de Pixel Crew : barre supérieure PixelCrew, liste des salles et agents à gauche, salles associées à de vrais projets" style="max-width:100%;height:auto;border-radius:6px" />
</p>

<p align="center">
  <img src="../../docs/screenshots/office.gif" width="860" alt="Animation de Pixel Crew : personnages tapant à leur bureau, sous-agents avec badge SUB et bulles d'activité" style="max-width:100%;height:auto;border-radius:6px" />
</p>

---

Vous ouvrez WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work et DeepSeek dans plusieurs projets, vous
lancez des sous-agents, vous laissez des commandes tourner… et vous perdez le fil de qui fait quoi. **Pixel Crew**
transforme tout cela en un bureau que vous lisez d'un coup d'œil : qui tape, qui a levé la main parce qu'il **a besoin
de vous**, qui a livré son travail et est parti, qui est allé prendre un café en attendant la suite — et où sont allés
les tokens, le temps de travail et les crédits du jour.

Les sept outils suivent **la même règle** : fenêtre d'admission de 30 jours, une salle par `cwd` réel, tokens incluant
les succès de cache, temps de travail mesuré sur l'activité réelle et total de la sala couvrant tout l'historique du
projet. Les sept noms sont toujours écrits en entier — jamais « et quatre autres ». Voir
[Comptes, utilisation et métriques unifiées](#comptes-utilisation-et-métriques-unifiées).

Et quand deux agents ou plus n'ont rien à faire, le bureau a une **vie sociale** : chacun a sa personnalité, et ils
regardent le football ensemble au salon, jouent aux jeux vidéo et au ping-pong, papotent à la cuisine, se rafraîchissent
au miroir et parient des pièces au pierre-feuille-ciseaux. Voir [Vie sociale](#vie-sociale).

Tout tourne sur votre machine, en lisant uniquement les fichiers et bases locaux que ces outils écrivent déjà. Rien ne
quitte l'ordinateur : Pixel Crew ne lit pas vos identifiants et n'effectue aucun appel externe (hors vérification
optionnelle de version, World et accès téléphone, tous deux optionnels).

## Sommaire

- [À quoi ça ressemble](#à-quoi-ça-ressemble)
- [Installation](#installation)
- [Mode d'emploi](#mode-demploi)
- [Comptes, utilisation et métriques unifiées](#comptes-utilisation-et-métriques-unifiées)
- [Configuration](#configuration)
- [Pixel Crew World](#pixel-crew-world)
- [Comment ça marche](#comment-ça-marche)
- [Confidentialité et sécurité](#confidentialité-et-sécurité)
- [Développement](#développement)
- [Dépannage](#dépannage)
- [Avertissement](#avertissement)
- [Crédits et licence](#crédits-et-licence)
- [Vie sociale](#vie-sociale)

## À quoi ça ressemble

**Vue d'ensemble.** L'immeuble a un accueil avec des ascenseurs, une cuisine, des toilettes et un salon ; chaque projet
qui a une session ouverte reçoit sa salle le long du couloir. En haut, les compteurs et l'utilisation de chaque compte ;
à gauche, les salles et les agents ; en bas, le fil d'activité.

![Vue d'ensemble de Pixel Crew : immeuble avec accueil, cuisine, toilettes, salon et salles de projet ; barre latérale avec les salles et les agents ; utilisation des comptes en haut ; fil d'activité en bas](../../docs/screenshots/overview.png)

<table>
  <tr>
    <td width="50%"><img src="../../docs/screenshots/agent-details.png" alt="Panneau de détails d'un agent Pixel Crew : activité en cours, tâches, sous-agents, chronologie et vie sociale" style="max-width:100%;height:auto;border-radius:6px" /></td>
    <td width="50%"><img src="../../docs/screenshots/night.png" alt="Bureau Pixel Crew la nuit, avec lampadaires et lampes allumés et salles éclairées" style="max-width:100%;height:auto;border-radius:6px" /></td>
  </tr>
  <tr>
    <td><b>Détails de l'agent :</b> activité en cours, tâches avec leur progression, sous-agents, chronologie et statistiques.</td>
    <td><b>Jour et nuit :</b> le ciel aux fenêtres et l'éclairage suivent l'heure locale.</td>
  </tr>
</table>

<table>
  <tr>
    <td width="42%"><img src="../../docs/screenshots/collab.png" alt="Sous-agents avec badge SUB travaillant aux côtés de l’agent principal dans une salle de projet" style="max-width:100%;height:auto;border-radius:6px" /></td>
    <td width="58%">
      <b>La collaboration bien visible.</b> Les sous-agents sont des collègues avec leur propre nom et un badge : ils
      arrivent par l'ascenseur, travaillent dans la salle du projet et, une fois leur travail terminé, vont remettre le
      résultat (📦) à l'agent qui les a appelés avant de partir.<br /><br />
      <b>A besoin de vous.</b> Quand un agent attend une permission ou une réponse dans le terminal, il court à son bureau
      et lève la main, avec un signal qui clignote — et une alerte s'affiche à l'écran (en option avec un son et une
      notification du navigateur). Vous pouvez valider, répondre à la question ou envoyer la prochaine instruction
      directement depuis là.
    </td>
  </tr>
</table>

<table>
  <tr>
    <td width="58%">
      <b>En attente du shell.</b> Quand l'agent finit son tour mais laisse une commande tourner (tests, build,
      déploiement…), il ne part pas se promener : il reste à son bureau avec un sablier qui tourne au-dessus de la
      tête, le terminal qui affiche la progression et une bulle avec la commande et le temps écoulé. Et l'attente tourne
      à la comédie : d'abord il mange du pop-corn en regardant le terminal ; après 3 min, il croise les bras et tourne
      sur sa chaise ; après 10 min, il se couvre de toiles d'araignée ; après 25 min, il pique un somme. Quand la
      commande se termine, il se lève et fête ça avec des confettis — ou récolte un nuage de pluie si elle a échoué.
      Dans la liste latérale et dans les détails, un chronomètre indique depuis combien de temps chaque commande tourne.
    </td>
    <td width="42%"><img src="../../docs/screenshots/shell-wait.png" alt="Un agent attendant un shell mange du pop-corn à son bureau, avec un sablier et la bulle « Lancer la suite de tests · 1 min »" style="max-width:100%;height:auto;border-radius:6px" /></td>
  </tr>
</table>

**La lumière s'éteint.** Quand vous fermez la dernière session d'un projet, le dernier personnage va jusqu'à
l'interrupteur, éteint la lumière et sort par l'ascenseur — puis la salle est démontée et devient un jardin jusqu'à
l'arrivée d'un nouveau projet. Si le jardin se retrouve entre deux salles, la salle la plus éloignée déménage : elle est
montée à l'emplacement libre, l'équipe s'y rend à pied, et l'ancienne adresse s'éteint et est démontée. Ainsi,
l'immeuble ne garde pas de trous et rétrécit tout seul.

| 1. La salle est montée, encore éteinte | 2. Quelqu'un allume la lumière et tout le monde travaille | 3. Le dernier sort et éteint la lumière | 4. La salle devient un jardin |
| --- | --- | --- | --- |
| <img src="../../docs/screenshots/lifecycle-1.png" alt="La salle se construit, les meubles apparaissent avec les lumières éteintes" style="max-width:100%;height:auto;border-radius:6px" /> | <img src="../../docs/screenshots/lifecycle-2.png" alt="Lumières allumées, plusieurs agents travaillant à leur bureau" style="max-width:100%;height:auto;border-radius:6px" /> | <img src="../../docs/screenshots/lifecycle-3.png" alt="La dernière personne est partie et a éteint les lumières, les meubles restent en place" style="max-width:100%;height:auto;border-radius:6px" /> | <img src="../../docs/screenshots/lifecycle-4.png" alt="Le terrain devient un jardin après le démontage de la salle" style="max-width:100%;height:auto;border-radius:6px" /> |

<table>
  <tr>
    <td width="34%"><img src="../../docs/screenshots/mobile.png" alt="Pixel Crew sur un téléphone : l’utilisation des comptes reste en haut et les panneaux s’adaptent au petit écran" style="max-width:100%;height:auto;border-radius:6px" /></td>
    <td>
      <b>Aussi sur téléphone.</b> L'interface s'adapte aux petits écrans : l'utilisation des comptes reste en haut, la
      liste des salles devient un panneau coulissant et les détails s'ouvrent de bas en haut. Pour autoriser l'accès
      depuis le réseau local, voir <a href="#ouvrir-sur-le-téléphone-facultatif">Ouvrir sur le téléphone</a>.
    </td>
  </tr>
</table>

> Toutes les captures sont de vraies vues de l’interface Pixel Crew en mode démonstration (`?mock=1`) ; projets, personnes et comptes sont fictifs.

## Installation

### Prérequis

- **macOS** (testé) ou Linux.
- **[Claude Code](https://code.claude.com)** installé, avec un ou plusieurs comptes (2.1.287 ou plus récent pour le mod).
- **Node.js >= 22.15** et **npm** (22.23.2 de `.nvmrc` recommandé ; `node:sqlite` et `zstdCompressSync` exigent 22.15+ ; l'image Docker utilise déjà Node 24).
- Au moins l'un des sept outils utilisé localement (aucun plugin n'est nécessaire pour les voir).
- **Docker Desktop** (ou Docker Engine avec Compose v2), si vous voulez le faire tourner dans un conteneur.

### 1. Téléchargez le projet

```bash
git clone https://github.com/nebulac666/pixel-crew.git
cd pixel-crew
npm install
```

> `npm install` ne télécharge que des outils de compilation (Vite, TypeScript, tsx…). Le serveur de Pixel Crew n'a
> aucune dépendance d'exécution : il n'utilise que les modules natifs de Node.

### 2. Lancez Pixel Crew

**Option A — Docker (recommandé pour le laisser toujours allumé)**

```bash
npm run docker:up
```

Le script détecte vos comptes Claude Code, ne monte que les dossiers nécessaires (en lecture seule), construit l'image
et démarre le conteneur — qui redémarre tout seul avec Docker. Ouvrez **http://localhost:8181**. Dans Docker, seules
les sources Claude Code et Codex sont actives ; WorkBuddy, Cursor, TRAE CN, Doubao Work et DeepSeek sont lus en mode
Node (voir [Sources et différences par outil](#sources-et-différences-par-outil)).

**Option B — Node, sans Docker**

```bash
npm run build
npm start
```

Ouvrez **http://localhost:8181**. Pour développer, utilisez `npm run dev` (serveur + Vite avec rechargement automatique).

Depuis un outil d'IA avec sandbox, utilisez `./start-clean.sh` (efface `NODE_OPTIONS` et les identifiants
temporaires de sandbox pour que Node voie le vrai système de fichiers) ; pour laisser le service tourner détaché du
terminal, enveloppez-le avec un double fork + setsid externe. `start-clean.sh` ne fait que nettoyer l'environnement
puis `exec` le serveur ; contrairement au projet d'origine, il fixe `OFFICECREW_TERMINAL=1` et garde
`OFFICECREW_WORLD=0`, `OFFICECREW_MENSAGENS=0`, `OFFICECREW_PTY=0` et `OFFICECREW_UPDATE_CHECK=0`.

Ouvrez maintenant l'un des sept outils dans un projet et regardez votre agent arriver par l'ascenseur. 🎉

**Application de bureau (expérimentale, sans Node).** Elle embarque le serveur et le frontend compilé : un double-clic
suffit ; elle écoute uniquement sur `127.0.0.1:8181`, fixe `OFFICECREW_TERMINAL=1` (terminal et approbations
disponibles en local) et désactive les messages depuis le bureau, le terminal interactif (`node-pty` n'est pas
embarqué), World, la vérification de version et le mode démo. **Afficher l'historique des sessions** est désactivé par
défaut ; activez-le dans **Paramètres › Notifications › Afficher l'historique des sessions** (les sessions terminées
rejouent la sortie brute).

```bash
npm run electron:dev            # compile et ouvre la fenêtre de bureau pour déboguer
npm run electron:package        # compile les trois systèmes, dans des dossiers séparés
npm run electron:package:mac    # macOS arm64 uniquement
npm run electron:package:win    # Windows x64 uniquement
npm run electron:package:linux  # Linux x64 uniquement
```

Les paquets sont séparés par système : `release/mac/` (dmg et zip arm64), `release/win/` (installateur NSIS x64) et
`release/linux/` (AppImage x64). Sur macOS, faites clic droit › Ouvrir si Gatekeeper bloque le premier lancement. Les
paquets Windows et Linux peuvent être compilés sur ce Mac, mais n'ont pas été testés sur ces systèmes.

### 3. Installez le mod Pixel Crew dans Claude Code (facultatif, pour approbations et messages en direct)

```bash
npm run mod:install                        # o mod e os plugins de permissões e de mensagens, em cada conta
npm run mod:install -- --sem-permissoes    # sem responder permissões e perguntas pelo escritório
npm run mod:install -- --sem-mensagens     # sem mandar mensagens aos agentes pelo escritório
```

Pixel Crew fournit un [mod](https://code.claude.com/docs/en/plugins/mods/overview) (un plugin qui tourne à l'intérieur de
Claude Code) et l'installe dans chaque compte, via `claude plugin` lui-même, à partir de ce dossier. Avec lui :

- l'**utilisation sur 5 heures et sur la semaine** de chaque compte s'affiche en direct dans Pixel Crew ;
- le terminal affiche une ligne quand **une autre session a besoin de vous** (permission ou réponse) ;
- la commande **`/officecrew`** devient disponible dans Claude Code ;
- vous pouvez **valider ou refuser depuis le bureau** les demandes de permission (« Do you want to… ») et **répondre aux
  questions** de l'agent, avec le plugin `officecrew-permissoes` (voir [Répondre depuis le bureau](#répondre-depuis-le-bureau)) ;
- vous pouvez **envoyer des messages** à l'agent depuis le bureau, comme si vous tapiez dans son terminal, avec le plugin
  `officecrew-mensagens` (voir [Envoyer des messages](#envoyer-des-messages)).

Il faut **Claude Code 2.1.287 ou plus récent** (`claude --version`). Le mod tourne dans chaque session, avec vos
permissions, et n'accède qu'à ce qui est listé dans [`mod/README.md`](../../mod/README.md) ; pour vérifier sans rien exécuter,
`claude plugin validate mod/officecrew` affiche les événements qu'il traite et les appels qu'il fait. Les sessions déjà
ouvertes chargent le mod avec `/reload-plugins` (ou à leur réouverture). Si le compte utilisait l'ancienne méthode
(ci-dessous), `mod:install` retire la dérivation (tap) et le hook du `settings.json` (avec sauvegarde), puisque le mod
fait la même chose. Vérifiez avec `npm run mod:status` ; pour revenir en arrière : `npm run mod:uninstall`.

> Le mod est lu depuis ce dossier. Si vous déplacez le dossier, relancez `npm run mod:install`.

<details>
<summary><b>Claude Code antérieur à 2.1.287 : l'ancienne méthode</b></summary>

Sans les mods, l'utilisation en direct et la réponse depuis le bureau passent par deux installateurs qui modifient le
`settings.json` de chaque compte (avec une sauvegarde préalable) :

```bash
npm run usage:install    # põe um "tap" na frente do statusline de cada conta, que captura o uso de 5h/semanal
npm run hooks:install    # acrescenta o hook PermissionRequest, para responder permissões pelo escritório
```

Votre statusline continue de s'afficher comme avant. Pour revenir en arrière : `npm run usage:uninstall` et
`npm run hooks:uninstall`. Les deux pointent vers ce dossier : si vous déplacez le dossier, relancez-les (en attendant,
la statusline des comptes affiche une erreur). Quand vous mettrez à jour Claude Code, passez au mod :
`npm run mod:install` retire l'ancienne dérivation et l'ancien hook (avec sauvegarde) pour éviter que deux mécanismes
capturent l'utilisation ou répondent à la même demande.

</details>

### 4. Codex dans le bureau (facultatif)

Si vous utilisez aussi **Codex** d'OpenAI (la CLI `codex` ou l'app), ses sessions entrent dans le même bureau : chaque
projet est une salle — la même que celle de Claude Code, quand les deux sont ouverts sur le même projet — et chaque
session, un personnage avec le badge **CODEX**. Pixel Crew trouve tout seul le dossier de Codex (`~/.codex`, `CODEX_HOME`
ou `~/.codex*`) et lit les conversations, sans rien installer. Pour voir Codex **en direct** (ce qu'il fait en ce
moment, qui a besoin de vous) et valider des commandes depuis le bureau, installez les hooks :

```bash
npm run codex:install      # acrescenta os hooks do Pixel Crew em ~/.codex/hooks.json (backup antes; os outros ficam)
npm run codex:status       # confere
```

Ensuite, **ouvrez Codex et validez les hooks de Pixel Crew dans `/hooks`** : Codex n'exécute un nouveau hook qu'après
votre validation (Pixel Crew n'enregistre jamais cette validation à votre place). Avec Pixel Crew dans Docker, pour envoyer
des messages aux sessions Codex, laissez aussi tourner `npm run codex:bridge` sur le Mac (voir [Codex](#codex)).

### Ouvrir sur le téléphone (facultatif)

Par défaut, Pixel Crew n'accepte que les connexions venant de l'ordinateur lui-même. Pour l'ouvrir sur le téléphone (sur
le même Wi-Fi), avec Docker :

```bash
printf 'OFFICECREW_BIND=0.0.0.0\n' > .env
npm run docker:up -- --no-build
```

Ouvrez ensuite `http://<ip-do-computador>:8181` sur le téléphone (sur macOS : `ipconfig getifaddr en0` ; si le
résultat est vide, `ipconfig getifaddr en1`). En mode Node, utilisez `OFFICECREW_HOST=0.0.0.0 npm start`.

> ⚠️ Dans ce cas, n'importe quel appareil du réseau voit l'activité des agents (commandes, fichiers, titres des
> sessions). À n'utiliser que sur des réseaux de confiance. Le [terminal](#terminal) (et avec lui la réponse et l'envoi
> de messages depuis le bureau) reste désactivé tant que le port est exposé. Pour revenir en arrière : supprimez le
> `.env` et lancez `npm run docker:up -- --no-build`.

#### Téléphone avec connexion et HTTPS (valider les demandes)

Au lieu d'exposer le port principal, ouvrez un **second port avec identifiant, mot de passe et HTTPS**. Le port 8181
reste limité à l'ordinateur (les hooks, les plugins et votre navigateur continuent de fonctionner sans connexion) ; le
port distant s'ouvre au réseau et chaque requête qui y arrive exige une connexion. Ce qui distingue les deux, c'est le
port par lequel la connexion est arrivée, jamais l'en-tête Host. Rien de tout cela n'existe avant le setup : sans lui,
aucun port supplémentaire n'est publié.

```bash
npm run remote:setup   # usuário, senha, nome do endereço e (opcional) um endereço próprio
npm run docker:up
```

`remote:setup` n'écrit dans le `.env` que le **hash** du mot de passe (scrypt), crée une CA locale et le certificat du
serveur dans `~/.officecrew/remote-tls`, et laisse un service qui annonce `<nome>.local` sur le réseau (mDNS ;
LaunchAgent sous macOS, systemd sous Linux). Ouvrez `https://<nome>.local` sur le téléphone (avec `:4748` si le port
443 était occupé). La première fois, acceptez l'avertissement, touchez **Installez le certificat Pixel Crew** et
faites-lui confiance (iPhone : Réglages › Profil téléchargé › Installer, puis Réglages › Général › Informations ›
Réglages des certificats ; Android : Sécurité › Chiffrement et identifiants › Installer un certificat › Certificat CA),
en vérifiant l'empreinte que le setup a affichée.

- **CA restreinte :** elle ne signe que `localhost`, les noms `.local`, votre propre adresse et les IP de réseau privé.
  Même si sa clé fuitait, un certificat pour n'importe quel autre site serait refusé par le téléphone qui lui fait
  confiance. Changer votre propre adresse crée une nouvelle CA (réinstallez le certificat sur le téléphone). La clé de
  la CA n'entre jamais dans le conteneur.
- **Adresse propre** (ex. : `meuclaude.home`) : elle figure dans le certificat, mais le téléphone ne la trouve qu'avec
  une entrée dans le DNS du routeur pointant vers l'IP de l'ordinateur. `<nome>.local` fonctionne sans rien configurer.
- **Ce que le téléphone peut faire :** par défaut, valider et refuser les demandes de permission.
  `OFFICECREW_REMOTE_ALLOW` dans le `.env` accepte `permissions`, `messages`, `terminal` et `spawn`, séparés par des
  virgules, ou `none` (consultation seule). Le terminal interactif ne fonctionne jamais depuis le téléphone.
- **Livraisons** (téléphone, avec `terminal` autorisé) : le bouton en forme de boîte dans la barre du haut liste ce que
  chaque agent a terminé, avec un résumé et des pièces jointes (captures d'écran, PDF, fichiers qu'il a envoyés) qui
  s'ouvrent d'un simple toucher.
- **Nouvel agent** (le bouton **+**) : lance une session Claude Code en arrière-plan sur l'ordinateur (`claude --bg`,
  dans le dossier choisi), qui apparaît dans le bureau et reçoit les messages et les demandes de permission via
  Pixel Crew. Dans un dossier auquel Claude Code ne fait pas encore confiance, il ouvre, déjà rempli, l'écran de nouvelle
  session de l'appli Claude, et vous appuyez sur Enter là-bas. **Désactivé par défaut :** il faut `OFFICECREW_PTY=1` (la
  même activation que le [terminal interactif](#terminal-interactif-prendre-le-contrôle-nouvelle-session-et-fermer) ;
  dans Docker, mettez-la dans le `.env` et laissez tourner `npm run codex:bridge` sur l'ordinateur) et, depuis le
  téléphone, `spawn` dans `OFFICECREW_REMOTE_ALLOW` aussi.
- **Dictée** (dans Nouvel agent et dans la zone de message) : nécessite `whisper-cli` et `ffmpeg` (`brew install
  whisper-cpp ffmpeg`) et un modèle multilingue dans `~/.local/share/whisper/` (`ggml-small.bin` se trompe moins que
  `ggml-base.bin` ; les `.en` ne comprennent que l'anglais). Sans eux, le bouton Dicter n'apparaît pas. La voix ne
  quitte jamais l'ordinateur. `OFFICECREW_WHISPER_BIN`, `OFFICECREW_FFMPEG_BIN`, `OFFICECREW_WHISPER_MODEL` et
  `OFFICECREW_DICTATION_LANGS` (par défaut `pt,en`) permettent de l'ajuster.
- **Hors de chez vous (Tailscale) :** avec Tailscale sur l'ordinateur et sur le téléphone, `tailscale serve --bg
  --https=443 https+insecure://127.0.0.1:443` publie le port distant (avec connexion) uniquement pour vos appareils,
  avec un certificat valide sur `https://<computador>.<tailnet>.ts.net` ; ajoutez ce nom à `OFFICECREW_ALLOWED_HOSTS`.
  Pointez toujours vers le port distant, jamais vers le 8181 (qui ne demande pas de connexion).
- **Session :** 30 jours ; changer le mot de passe (relancer le setup) les ferme toutes, et **Réglages › Accès
  depuis le téléphone › Se déconnecter** ferme celle de cet appareil. Après 5 mauvais mots de passe d'affilée, chaque nouvelle tentative attend
  de 1 s à 5 min.
- **L'IP a changé ?** `docker:up` réémet le certificat du serveur quand la nouvelle IP n'y figure pas ou quand il
  expire dans moins de 30 jours, avec la même CA (le téléphone continue de lui faire confiance) ; le serveur remplace le
  certificat sans redémarrer.
- **Désactiver :** `npm run remote:setup -- --off` et `npm run docker:up`.

Sans HTTPS, le port distant ne démarre pas ; `OFFICECREW_REMOTE_INSECURE_HTTP=1` force le HTTP simple (mot de passe et
cookie en clair sur le réseau). En mode Node : `OFFICECREW_REMOTE_PORT` et `OFFICECREW_REMOTE_HOST` (par défaut
`0.0.0.0:4748`) et `OFFICECREW_REMOTE_TLS_DIR` (par défaut `~/.officecrew/remote-tls/server`).

### Mettre à jour

La version utilisée apparaît dans la barre du haut, à côté de « Connecté », et dans **Réglages › À propos**. Toutes les
6 heures, Pixel Crew vérifie sur GitHub si une nouvelle version est sortie (les les releases de ce dépôt
de ce dépôt). Si c'est le cas, le badge vert **Nouvelle version** remplace le numéro, avec une alerte et un point sur
le bouton des réglages. Dans **À propos**, vous trouverez le lien vers ce qui a changé et le bouton **Vérifier
maintenant** (les notes de chaque version sont aussi dans [`CHANGELOG.md`](../../CHANGELOG.md)). Pour mettre à jour :

```bash
git pull
npm install
npm run docker:up        # ou: npm run build && npm start (e depois npm run mod:install)
```

> Si `git pull` s'arrête avec « Your local changes to the following files would be overwritten by merge:
> package-lock.json », lancez `git checkout -- package-lock.json` et recommencez : jusqu'à la 0.4.0, `npm install`
> modifiait ce fichier.

`docker:up` met aussi à jour le mod dans les comptes où il est déjà installé (il ne l'installe jamais tout seul) et
vous prévient : « Mod mis à jour en 0.3.0 pour Compte D ; sessions ouvertes : /reload-plugins ». En mode Node, lancez
`npm run mod:install` après la mise à jour. Pour ne pas interroger GitHub, utilisez `OFFICECREW_UPDATE_CHECK=0` (dans le
`.env`, pour Docker).

### Désinstaller

```bash
npm run mod:uninstall                       # tira o mod, os plugins de permissões e de mensagens e o marketplace
npm run codex:uninstall                     # tira os hooks do Pixel Crew do Codex (os outros ficam)
npm run docker:down                         # para o container
docker volume rm officecrew_officecrew-data     # apaga os dados do container (nomes, salas, linha do tempo e estatísticas)
docker image rm officecrew:local              # apaga a imagem
rm -rf ~/.officecrew                          # apaga os dados locais (uso capturado, nomes, salas, linha do tempo e estatísticas)
```

Il ne reste plus qu'à supprimer le dossier du projet — lancez `mod:uninstall` **avant**, sinon Claude Code se plaindra,
dans les comptes, du marketplace disparu. Si vous avez utilisé l'ancienne méthode, lancez aussi `npm run usage:uninstall`
(qui rétablit la statusline d'origine) et `npm run hooks:uninstall` (qui retire le hook de permission) ; sans eux, la
statusline des comptes se met à afficher une erreur (et le hook, à échouer en silence). `mod:install`, qui retire
l'ancienne dérivation et l'ancien hook, ainsi que les anciens installateurs et désinstallateurs, laissent des copies
`settings.json.officecrew-backup-<data>` dans le dossier de chaque compte (ex. : `~/.claude/`) ; supprimez-les si vous
n'en avez plus besoin.

## Mode d'emploi

### Ce que fait chaque personnage

| État | Ce que vous voyez |
| --- | --- |
| **Au travail** | À son bureau, en train de taper. L'écran et une bulle montrent l'activité : 📖 lecture, ✏️ modification, 💻 terminal, 🧪 tests, 🌐 recherche… |
| **A besoin de vous** | Court à son bureau et lève la main, avec un signal qui clignote : il attend une permission ou une réponse dans le terminal. |
| **Attend le shell** | A fini son tour mais a laissé une commande tourner (tests, build, déploiement…) ; il reste donc à son bureau avec un sablier qui tourne au-dessus de la tête et le terminal en pleine progression : il mange du pop-corn en regardant, après 3 min il croise les bras et tourne sur sa chaise, après 10 min il se couvre de toiles d'araignée et après 25 min il pique un somme ; quand la commande se termine, il se lève et fête ça avec des confettis (ou récolte un nuage de pluie si elle a échoué). Au bout de 40 s, s'il y a des collègues sans rien à faire, il peut rejoindre un groupe — sablier sur la tête. |
| **Inactif** | A fini son tour et se promène : café à la cuisine, fontaine à eau, toilettes, canapé du salon, téléphone sur le pouf, miroir. Avec des collègues sans rien à faire, il rejoint un groupe : télé, jeux vidéo, ping-pong, pause à la cuisine, chifoumi (voir [Vie sociale](#vie-sociale)). Après 10 min sans bouger, il pique un somme — mais un collègue peut le réveiller pour rejoindre un groupe. |
| **Sous-agent terminé** | Va jusqu'à l'agent qui l'a appelé, lui remet le résultat et sort par l'ascenseur. |
| **Session terminée** | S'en va ; si c'était le dernier de la salle, il éteint la lumière avant de sortir. |

À son arrivée, chaque personnage **utilise en priorité le titre réel de la session** comme nom affiché (jusqu'à 48
caractères ; une fois que vous avez choisi un nom personnalisé dans l'éditeur, le titre ne le remplace plus, et un
prénom chinois aléatoire comme 晓雯, 浩然 ou 佳宁 n'est utilisé que si le titre est vide), avec une **pastille colorée
portant la lettre du compte** (C, D… ; badge `CODEX` creux pour Codex). Un personnage sans nouveau message ni tâche
pendant **8 heures** s'en va et revient quand le travail reprend. Voir [Modifier le personnage](#modifier-le-personnage).

### Interface

- **Unifié pour les sept outils :** WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work et DeepSeek
  partagent la même fenêtre de 30 jours, la même nomenclature, la même attribution des salles, la même machine à
  états, la même synchronisation en temps réel et le même calendrier d'historique. La barre supérieure affiche
  **30 jours / 7 jours / aujourd'hui** en tokens, temps de travail et crédits (WorkBuddy uniquement), ainsi que
  quatre classements quotidiens et celui de qui n'a pas travaillé aujourd'hui ; le total de la salle couvre
  **toutes les sessions historiques sous ce `cwd`**, y compris supprimées ou archivées, et les détails séparent
  « propre / sous-agents ». Ordre fixe : Codex → Claude Code → WorkBuddy → Cursor → TRAE CN → Doubao Work → DeepSeek.
- **En haut :** les compteurs (salles, agents, au travail, sous-agents, shells en cours, ont besoin de vous) et une carte
  d'**utilisation par compte** (tokens sur 30 jours / 7 jours / aujourd'hui, plus solde et dépense de crédits sur 30 jours / 7 jours / aujourd'hui pour WorkBuddy ; « actualisé il y a X min » en haut à droite). Celui des shells n'apparaît que lorsqu'une commande tourne ; cliquez dessus pour aller
  jusqu'à celui qui attend. Le bouton **Actualiser** (`POST /api/refresh`) resynchronise aussitôt les sessions et salles ajoutées, renommées ou supprimées. Sous le logo se trouvent la connexion et la version utilisée, qui devient le badge
  **Nouvelle version** quand une nouvelle version sort (voir [Mettre à jour](#mettre-à-jour)).
- **Panneau latéral :** recherche, filtre par compte et liste des salles avec leurs agents et sous-agents.
- **Panneau de détails :** cliquez sur un personnage (dans l'immeuble ou dans la liste) pour voir son activité, ses
  tâches, ses sous-agents, sa chronologie et ses statistiques (outils, tokens, coût, lignes modifiées, modèle, branche).
- **Fil d'activité :** les dernières activités de tout le bureau.
- **Réglages (⚙) :** noms, bulles, à quel point les inactifs se promènent, cycle jour/nuit, sons, notifications du
  navigateur, mode démonstration, **Afficher bureau et agents** (masquer des salles ou personnages sans modifier
  les statistiques locales), **Dossiers des outils** (chemins détectés avec badge « Trouvé » ; surcharge possible dans
  `~/.officecrew/paths.json`) et **À propos** (version utilisée et nouvelle version). **Aide (?) :** légende,
  raccourcis et une section distincte pour chacun des sept outils (WorkBuddy, Codex, Claude Code, Cursor, TRAE CN,
  Doubao Work et DeepSeek).
- **Ma journée (📊) :** où est passé le temps de la journée (voir [Ma journée](#ma-journée-et-classements-quotidiens)). **Timelapse** et
  **Historique** (les horloges de la barre du haut) : voir [Timelapse de la journée](#timelapse-de-la-journée) et [Terminal](#terminal).

**Caméra :** faites glisser pour la déplacer, utilisez la molette pour zoomer, double-cliquez sur un personnage pour le suivre.

**Raccourcis :** `/` recherche · `F` suivre la sélection · `T` terminal · `L` timelapse · `M` ma journée · `B` classements quotidiens · `P` demande
suivante (permission ou question) · `O` ou `0` vue d'ensemble · `Esc` effacer la sélection · `[` panneau latéral · `]` fil d'activité · flèches/`WASD` déplacer ·
`+` `-` zoom · `?` aide.

### Thèmes du bureau

Dans **Réglages → Apparence → Thème du bureau**, choisissez :

- **Automatique** (par défaut) : suit le calendrier, à l'heure locale. Halloween du 1er au 31 octobre, Noël du
  1er novembre au 26 décembre et, le reste de l'année, l'apparence d'origine.
- **Aucun** : toujours l'apparence d'origine.
- **Noël** : guirlandes, lumières chaudes, sapins avec des cadeaux, tapis de Noël, neige aux fenêtres et bonnets sur les personnages.
- **Halloween** : citrouilles, fantômes décoratifs, toiles d'araignée, chauves-souris, lumières violettes, tapis thématiques et accessoires de déguisement.

Le changement est immédiat et le choix est enregistré dans ce navigateur. Les thèmes conservent les trajets,
les activités et les animations des agents. Le cycle jour/nuit reste une option indépendante.

<table>
  <tr>
    <td width="50%"><img src="../../docs/screenshots/seasonal-christmas.png" alt="Bureau avec le thème Noël : sapins avec cadeaux, guirlandes, lumières, tapis rouges et bonnets" style="max-width:100%;height:auto;border-radius:6px" /></td>
    <td width="50%"><img src="../../docs/screenshots/seasonal-halloween.png" alt="Bureau avec le thème Halloween : citrouilles, fantômes, toiles, chauves-souris, lumières violettes et déguisements" style="max-width:100%;height:auto;border-radius:6px" /></td>
  </tr>
</table>

### Langues

L'interface est disponible en **français, 简体中文, anglais, espagnol et portugais**. Le 简体中文 est la langue
source : choisissez Automatique pour suivre la langue du navigateur (avec repli sur 简体中文) ou fixez une langue
dans **Réglages › Langue** (le choix est enregistré dans ce navigateur). Les textes générés par le serveur
(activités, alertes, terminal, journaux et scripts d'installation) suivent `OFFICECREW_LANG` et, à défaut, la langue
du système : `zh-CN`, `en`, `pt-BR`, `es` ou `fr`. Les navigateurs en `zh-CN`, `zh-SG` ou `zh-Hans` sélectionnent
automatiquement 简体中文. Un texte sans traduction s'affiche en 简体中文 (les quatre traductions maintiennent
3142/3142 clés vérifiées par tests). Pixel Crew World utilise l'anglais pour ses e-mails et son protocole côté serveur.

### Jour, nuit et sons

Le bureau suit l'**heure locale** : tard dans la nuit et le soir, la pelouse et la rue deviennent bleutées et sombres,
les lampadaires, les lampes, les machines et les écrans allumés projettent des halos de lumière, les salles occupées
sont éclairées (la lumière qui s'éteint quand la salle se vide reste de mise), les voitures passent phares allumés et
des lucioles apparaissent dans le jardin. À l'aube (~5–7 h) et au crépuscule (~17–19 h), tout prend une teinte chaude,
et pendant la journée le soleil entre par les fenêtres et dessine des bandes de lumière sur le sol — courtes à midi,
longues et orangées en fin d'après-midi. Dans **Réglages › Cycle jour/nuit**, vous pouvez choisir automatique, toujours
jour ou toujours nuit ; pour tester une heure, utilisez `?hora=21:30` dans l'URL.

Les **sons** sont désactivés par défaut. Une fois activés dans **Réglages › Sons**, ils sont synthétisés par le
navigateur lui-même (sans fichiers audio) et discrets : le clavier de ceux qui travaillent dans les salles visibles, le
« ding » de l'ascenseur quand quelqu'un arrive ou s'en va, la cloche quand quelqu'un a besoin de vous, le petit
claquement d'une tâche terminée, et le ping-pong et l'arcade des groupes. Il y a un volume général, et chaque catégorie
s'active et se désactive séparément. Quand l'onglet est masqué, seule la cloche sonne.

### Terminal

Cliquez sur un agent et utilisez **Ouvrir le terminal** pour voir la conversation de la session telle que Claude Code
l'affiche : les prompts, les réponses, chaque outil appelé (avec la commande ou le diff) et le résultat, mis à jour en
direct. Cela vaut pour les agents principaux et les sous-agents ; en mode démonstration, la conversation est fictive.

En bas, pour les agents principaux, vous pouvez **taper** : `Enter` envoie et `Shift+Enter` va à la ligne. Le texte
entre dans la session comme si vous l'aviez tapé dans son terminal (voir [Envoyer des messages](#envoyer-des-messages)) ;
si l'agent est occupé, il entre quand l'agent a fini ce qu'il est en train de faire. Les sous-agents et les sessions de
l'historique restent en lecture seule.

- **Recherche :** quand le terminal a le focus, `Ctrl+F` (`⌘F` sur Mac) ou la loupe de l'en-tête ouvre la recherche
  dans la conversation, sans tenir compte des majuscules ni des accents. Le compteur indique la position (« 3/17 ») ;
  `Enter` et `Shift+Enter` passent au résultat suivant et au précédent, en dépliant les blocs repliés (« … +N lignes »)
  où se trouve le terme. La recherche reste active pendant que de nouveaux messages arrivent. `Esc` ferme la recherche ;
  l'appui suivant ferme le terminal.
- **Filtre :** **Tout**, **Prompts seuls** (vos prompts et les réponses finales de l'agent, sans les étapes
  intermédiaires) ou **Sans outils**.
- **Copier :** survolez (ou mettez le focus sur) un prompt, une réponse, une commande ou un résultat pour le copier.
- **Calendrier des sessions :** le calendrier de la barre du haut interroge les sessions par date sur les 7 / 30 /
  90 derniers jours ou une plage personnalisée, avec index partagé et liste des livrables des sept outils, regroupées
  par jour et recherchables par titre, projet ou compte. Une session terminée s'ouvre dans le
  terminal avec le projet, le titre et la date dans l'en-tête et « Session terminée à … » en bas ; une session encore
  ouverte ouvre le terminal en direct de l'agent.

Comme le terminal (et l'historique) affiche toute la conversation, il n'existe que lorsque Pixel Crew est accessible
**uniquement depuis l'ordinateur lui-même** (par défaut) et ne s'ouvre que via `http://localhost` ou `http://127.0.0.1`.
Avec le port ouvert au réseau (`OFFICECREW_BIND=0.0.0.0` ou `OFFICECREW_HOST=0.0.0.0`), il est désactivé. Détails dans
[Confidentialité et sécurité](#confidentialité-et-sécurité).

### Terminal interactif (prendre le contrôle, nouvelle session et fermer)

Avec `OFFICECREW_PTY=1` et en lançant avec `npm start` (hors Docker), la fenêtre de terminal de chaque agent principal
est interactive : le bouton **Ouvrir le terminal** du panneau de détails, le raccourci à côté de chaque agent dans la
liste latérale ou la touche `T` ouvrent la même fenêtre, avec des onglets pour les autres agents du même projet.

- Session ouverte ici : c'est le vrai Claude Code (taper, répondre ; Esc interrompt l'agent, comme dans le terminal).
- Session ouverte dans un autre terminal : **Prendre le contrôle ici** (en haut de la fenêtre) ferme la session là-bas
  et poursuit la **même conversation** ici (`claude --resume <sessão>`, dans le même dossier et avec le même compte).
  Le personnage garde son nom. Sous Windows, le terminal d'où la session est partie revient à la normale (Pixel Crew
  désactive les modes souris/clavier que Claude avait activés).
- **Fermer** met fin à la session, qu'elle soit ici ou dans un autre terminal (la conversation reste enregistrée).
- **Nouvelle session** (dans le panneau de la salle) ouvre un nouveau Claude Code dans le dossier du projet.

Prendre le contrôle et fermer demandent un second clic ; fermer la fenêtre ne met pas fin à la session. La fenêtre (et
le panneau de l'agent) peut être déplacée par sa barre et redimensionnée par le coin ; un double clic sur la barre la
remet à sa place.
**Désactivé par défaut :** activez-le avec `OFFICECREW_PTY=1` (lisez d'abord l'avertissement dans [Confidentialité et sécurité](#confidentialité-et-sécurité)).
Utilise `node-pty`, `@xterm/headless` (dépendances optionnelles) et le `claude` du PATH (`OFFICECREW_CLAUDE_BIN` pour
un autre) ; n'accepte que les requêtes venant de l'ordinateur lui-même. Au démarrage, Pixel Crew ouvre un terminal de
test : si `node-pty` ou `claude` ne fonctionnent pas, la fonction reste désactivée et le journal en donne la raison.
**Redémarrer Pixel Crew met fin aux sessions qu'il a ouvertes.**
Le terminal en direct reste disponible dans l'historique des sessions, pour les sous-agents et quand le mode interactif est désactivé.

### Timelapse de la journée

Le bouton **Timelapse** (une horloge avec une flèche de retour, ou la touche `L`) rejoue la journée en accéléré : les
salles qui s'allument et s'éteignent, les agents qui arrivent, travaillent, vous attendent, rejoignent les groupes, les
sous-agents qui entrent et sortent. La barre de lecture contient le jour, lecture/pause, la vitesse (60×, 180× ou
600× : une journée de 10 h en 10, 3⅓ ou 1 min), la chronologie déplaçable avec le graphique de qui était présent et au
travail, les repères des pics (cliquez pour y sauter) et **Revenir au direct**. Pendant ce temps, le bureau prend une
légère teinte sépia, avec le badge **REPLAY 14:32**, et le fil d'activité continue de montrer ce qui se passe maintenant.

Le serveur enregistre la chronologie **à partir du moment où il est allumé** (impossible de reconstituer le passé) :
des résumés de ce que le bureau affiche, sans les conversations, dans `~/.officecrew/timeline/` (dans Docker, dans le
volume de données), avec une taille limite par jour et les **7 derniers jours** conservés. Pour ne pas enregistrer :
`OFFICECREW_TIMELINE=0`. Détails dans [`server/README.md`](../../server/README.md).

Les personnages marchent plus vite pendant le replay, mais aux vitesses élevées, ceux qui restent peu de temps au
bureau atteignent à peine leur poste ; sauter à un autre moment montre tout le monde déjà en place.
### Répondre depuis le bureau

Avec le plugin de permissions installé (`npm run mod:install`, qui l'installe en même temps que le mod ; avec Claude Code
antérieur à 2.1.287, `npm run hooks:install`), quand un agent demande une permission — exécuter une commande, modifier
un fichier, ouvrir une page — la demande apparaît dans le bureau : le personnage lève la main, une alerte avec
**Répondre** s'affiche à l'écran et, dans les détails de l'agent, la carte **Demande la permission** montre la commande
(ou le diff de la modification) avec les boutons :

- **Valider** — et, quand Claude Code le propose, **Valider et ne plus demander** (la même règle que le terminal
  proposerait, par exemple `Bash(npm test:*)` dans ce projet) ;
- **Refuser** — avec un motif facultatif, transmis à l'agent, et la possibilité de l'interrompre ;
- **Répondre dans le terminal** — Pixel Crew laisse la demande de côté.

Le dialogue continue de s'afficher dans le terminal en même temps, et c'est la première réponse qui compte : si vous
répondez dans le terminal, la demande disparaît toute seule du bureau. Le compteur **ont besoin de vous** (et la touche
`P`) vous emmène à chaque demande.

Les **questions de l'agent** (`AskUserQuestion`) aussi : la carte de questions montre chaque question avec ses
options et leurs descriptions, comme le terminal les afficherait. Choisissez une option (ou plusieurs, quand la question
le permet) ou écrivez la vôtre dans **Autre**, puis utilisez **Répondre** ; **Refuser…** indique à l'agent que vous ne
voulez pas répondre, et **Répondre dans le terminal** laisse la question là-bas. La réponse arrive à l'agent comme si
vous l'aviez choisie dans le terminal.

- La demande passe par un hook `PermissionRequest` de Claude Code (celui du plugin, ou celui de l'ancienne méthode), qui
  ne la détourne que lorsqu'**une page de Pixel Crew est ouverte** sur cet ordinateur ; si Pixel Crew est arrêté ou
  qu'aucune page n'est ouverte, il se termine aussitôt et le terminal fonctionne normalement.
- Sans réponse depuis le bureau au bout de 5 minutes (jusqu'à 24 h avec `OFFICECREW_PERMISSION_TIMEOUT=86400` dans le
  bloc `env` du `settings.json`), la demande ne vaut plus que dans le terminal (les options du plugin sont dans
  [`mod/README.md`](../../mod/README.md) ; avec l'ancienne méthode, `npm run hooks:install -- --timeout 120` change le délai
  et `--port`, le port). Pour les **sous-agents en arrière-plan**, Claude Code n'affiche le dialogue dans le terminal
  qu'une fois le hook terminé : répondez depuis le bureau ou utilisez **Répondre dans le terminal**. Avec une attente
  de plus de 5 minutes, si 5 minutes passent sans aucune page ouverte capable de répondre (et sans
  [téléphone avec connexion](#téléphone-avec-connexion-et-https-valider-les-demandes) configuré pour répondre), la
  demande revient au terminal.
- Cela fonctionne avec le même verrou que le terminal : uniquement avec Pixel Crew accessible seulement depuis l'ordinateur
  lui-même et ouvert via `http://localhost`. Vérifiez avec `npm run mod:status` (ou `npm run hooks:status`, avec
  l'ancienne méthode).
  Cela fonctionne aussi depuis le [téléphone avec connexion](#téléphone-avec-connexion-et-https-valider-les-demandes) (c'est le réglage par défaut là-bas).
- En mode démonstration, les agents fictifs demandent aussi des permissions et posent des questions (pour de faux),
  pour que vous puissiez essayer.

### Envoyer des messages

Avec le plugin de messages installé (`npm run mod:install`, qui l'installe en même temps que le mod ; nécessite Claude
Code 2.1.287 ou plus récent), les détails de chaque agent principal gagnent la section **Envoyer un message**, et le bas
du [terminal](#terminal) devient une zone de saisie. Écrivez et appuyez sur `Enter` (`Shift+Enter` va à la ligne) : le
texte entre dans la session **comme si vous l'aviez tapé dans son terminal**. Vous pouvez répondre quand l'agent finit
son tour et attend la demande suivante, donner une nouvelle instruction ou corriger le cap, sans chercher la bonne fenêtre.

- La zone indique l'état : **en file** (la session récupère les messages toutes les 2 secondes), **remis** ou **non
  remis**, avec la raison. Si l'agent est occupé, le message attend et entre quand il finit son tour, comme un
  prompt tapé pendant que l'agent travaille.
- Le plugin tourne dans chaque session et ne parle à Pixel Crew que sur `127.0.0.1`. Sans lui (ou dans une session ouverte
  avant l'installation : utilisez `/reload-plugins`), l'astuce d'installation apparaît à la place de la zone. Les
  sous-agents ne reçoivent pas de messages.
- Cela fonctionne avec le même verrou que le terminal (accès local uniquement) et peut être désactivé avec `OFFICECREW_MENSAGENS=0`.
  Lisez l'avertissement dans [Confidentialité et sécurité](#confidentialité-et-sécurité).
  Depuis le [téléphone avec connexion](#téléphone-avec-connexion-et-https-valider-les-demandes), seulement avec `messages` dans `OFFICECREW_REMOTE_ALLOW`.
- En mode démonstration, les agents fictifs reçoivent aussi des messages (pour de faux).

### Modifier le personnage

Chaque session arrive avec le **titre réel de la session** comme nom affiché (jusqu'à 48 caractères ; un nom choisi manuellement dans l'éditeur n'est jamais écrasé). Sans titre, un nom et une apparence tirés au sort sont utilisés. Pour fixer le personnage d'un projet, ouvrez les
détails de l'agent principal et cliquez sur le crayon à côté du nom (**Modifier le personnage**). Dans l'éditeur :

- **Nom :** jusqu'à 24 caractères. Il ne peut pas reprendre celui de quelqu'un qui est dans le bureau ni celui choisi
  pour un autre projet.
- **Tirer au sort :** propose une autre apparence.
- **Éléments :** peau, cheveux, barbe, yeux, haut, bas, chaussures et accessoire, avec l'aperçu à côté.
- **Enregistrer :** s'applique au projet (la salle). La prochaine session ouverte dans ce projet arrive avec ce
  personnage. Avec deux sessions en même temps dans la même salle, la seconde reçoit un personnage tiré au sort.
- **Revenir au tirage au sort :** annule le choix.

Le choix est enregistré dans `~/.officecrew/names.json` et disparaît après 60 jours sans utilisation du projet. L'éditeur
a le même verrou que le terminal : le crayon n'apparaît qu'avec le terminal activé (sans `OFFICECREW_TERMINAL=0`) et
l'accès local, c'est-à-dire avec Pixel Crew accessible uniquement depuis l'ordinateur lui-même et ouvert via `http://localhost`.

### Codex

Les sessions Codex (CLI ou app) apparaissent comme celles de Claude Code : personnage, salle du projet, activité,
tâches, sous-agents, terminal et historique, utilisation sur 5 heures et sur la semaine, et **Ma journée** (tokens
seulement : Codex n'indique pas le coût). La pastille du compte Codex est évidée et porte le badge **CODEX**.

- **Sans rien installer**, Pixel Crew lit les fichiers que Codex écrit lui-même (les conversations dans `~/.codex/sessions`
  et les verrous des sessions ouvertes dans `~/.codex/thread-writer-locks`). Mais Codex n'écrit chaque étape **qu'une
  fois** qu'elle est terminée et n'écrit jamais « vous attend » : sans les hooks, le bureau montre Codex avec du retard
  et ne prévient pas quand il a besoin de vous.
- **Avec les hooks** (`npm run codex:install` puis validation dans `/hooks`), Codex prévient Pixel Crew à chaque étape :
  la session apparaît immédiatement, l'activité affichée est celle du moment et une demande de validation fait lever la
  main au personnage.
- **Valider depuis le bureau :** avec une page de Pixel Crew ouverte, la demande de validation de Codex attend votre
  réponse dans la carte **Demande la permission** jusqu'à **25 secondes** (`npm run codex:install -- --espera <s>`, de 5 à 120) :
  **Valider** ou **Refuser** (avec le motif). Contrairement à Claude Code, Codex n'affiche la validation dans le terminal
  **qu'après** la réponse du bureau ou la fin du délai — en attendant, le terminal affiche « En attente de réponse dans
  Pixel Crew… ». Il n'y a ni « toujours autoriser » ni « interrompre », et Codex ne permet pas de répondre à ses questions
  depuis l'extérieur.
- **Envoyer des messages :** la zone **Envoyer un message** fonctionne aussi pour Codex, via `codex queue` : le message
  entre dans la file de la session et Codex le prend quand il a fini ce qu'il est en train de faire (jusqu'à une dizaine
  de secondes plus tard). En mode Node, Pixel Crew lance lui-même la commande ; **dans Docker**, laissez tourner
  `npm run codex:bridge` sur le Mac (le conteneur ne voit pas votre Codex).
- **Utilisation sur 5 heures et sur la semaine :** elle provient des fichiers de Codex eux-mêmes et, comme tous les comptes, se rafraîchit toutes les 5 minutes ; en haut à droite figure seulement « actualisé il y a X min » (plus de ligne séparée pour l'âge des chiffres), et « sans quota » quand l'espace de travail n'a plus de crédits.
- **Quand la session entre :** au premier message (c'est à ce moment que Codex enregistre le dossier du projet) ; une
  CLI ouverte mais encore sans conversation n'apparaît pas.
- **Quand la session quitte le bureau :** la CLI de Codex fait tourner les sessions sur un serveur en arrière-plan, qui
  les garde chargées jusqu'à une minute après qu'elles sont devenues inactives et que plus personne ne les regarde ; le
  personnage peut donc mettre un peu de temps à partir après la fermeture du terminal.
- Les conversations du cloud de ChatGPT (sans fichier sur l'ordinateur) n'apparaissent pas. `OFFICECREW_CODEX=0` désactive Codex.

### GitHub dans le bureau

Ce que les agents font sur GitHub anime la salle du projet, sans token et sans accès à Internet : Pixel Crew lit dans les
transcripts les appels (`gh pr create`, `gh pr merge`, `git push`, `gh run watch`, `gh pr checks`, `gh run view`,
`gh release create` et les outils du MCP de GitHub) et leurs résultats.

| Événement | Ce qui se passe |
| --- | --- |
| 🎉 **PR ouverte ou mergée, release publiée** | Des confettis tombent dans la salle, tout le monde fête ça en sautillant et une banderole en donne la raison (« PR #12 mergée ! ») pendant ~12 s. |
| 🚨 **CI au rouge** | Des gyrophares clignotent dans les coins de la salle, le sol devient rougeâtre et une bulle « ! » apparaît au-dessus de celui qui a vu l'échec, jusqu'à une CI au vert dans la salle (qui tourne à la fête) ou pendant 10 min. |
| 🚀 **Push** | Seulement l'alerte et le fil d'activité. |

<table>
  <tr>
    <td width="50%"><img src="../../docs/screenshots/github-party.png" alt="Salle en fête pour un PR fusionné : confettis, banderole dorée « PR #12 mergée ! » et personnages qui célèbrent" style="max-width:100%;height:auto;border-radius:6px" /></td>
    <td width="50%"><img src="../../docs/screenshots/github-alarm.png" alt="Salle en alerte CI : sol rougeâtre, banderole rouge « CI en échec (feat/checkout) » et gyrophares" style="max-width:100%;height:auto;border-radius:6px" /></td>
  </tr>
</table>

Chaque événement génère aussi une alerte (« 🎉 Danilo a ouvert la PR #12 dans pixel-crew », « 🚨 CI en échec dans pixel-crew (feat/checkout) ») et entre
dans le fil d'activité. Seul ce qui se passe en direct anime la salle : ce qui était déjà dans les transcripts à
l'ouverture de Pixel Crew ne va que dans l'historique. Avec « réduire les animations » activé dans le système, rien ne
clignote ni ne tourne. En mode démonstration, des PR, des merges et des CI fictifs apparaissent de temps en temps.
### Ma journée et classements quotidiens

Le bouton **Ma journée** (ou la touche `M`) montre où est passée la journée : combien de temps les agents ont passé à
travailler et, mis en avant, combien de temps ils sont restés **à vous attendre** (permission, question ou choix) — avec
la plus longue attente, qui a attendu, où et quand. À côté : sessions, sous-agents, demandes, tokens et coût (quand
Claude Code enregistre le coût dans le transcript), ainsi que des graphiques par heure, par projet (de celui qui vous a
le plus attendu à celui qui vous a le moins attendu) et par compte, et le classement des plus longues attentes.
Choisissez le jour dans le sélecteur (Pixel Crew garde les 30 derniers) ; ouvert sur la journée en cours, le panneau se
met à jour toutes les 30 s. Chaque graphique a une version en tableau, et la légende active et désactive chaque statut.

Le temps compté est du **temps d'agent** : deux agents qui travaillent pendant une heure comptent pour deux heures.
Pixel Crew ne compte que ce qui se passe pendant qu'il tourne, et la journée suit le fuseau horaire de votre navigateur. Les activités réelles adjacentes espacées d'au plus
30 minutes fusionnent en un même segment ; **l'inactivité commence à `lastWorkEndAt`** (fin du dernier travail), pas
à la création de la session. Attendre un collègue compte toujours comme du travail.

Les quatre classements quotidiens (tokens historiques, temps historique, tokens du jour, temps du jour) plus celui de
qui n'a pas travaillé aujourd'hui utilisent les mêmes définitions, avec médailles et clic vers les détails.
Avec le mode démonstration activé, le panneau affiche des chiffres fictifs (avec le badge « démonstration ») et permet
de basculer vers les données réelles ; les agents de la démo n'entrent jamais dans les vraies statistiques.

### Mode démonstration

Vous voulez voir le bureau plein sans avoir de sessions ouvertes ?

- Ajoutez **`?mock=1`** à l'URL (ex. : http://localhost:8181/?mock=1) pour tout simuler dans le navigateur, sans vos
  vraies sessions. Paramètres : `&speed=3` accélère le temps et `&sessions=6` change le nombre de sessions simulées.
- Ou activez-le depuis l'interface — **Voir la démonstration** (quand le bureau est vide) ou **Réglages › Mode
  démonstration** —, ce qui ajoute des agents fictifs à côté des vrais. Avec `npm run demo` (ou `OFFICECREW_DEMO=1` dans
  le `.env` de Docker), ce mode est activé dès le démarrage.

## Comptes, utilisation et métriques unifiées

Les sept outils — **WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work et DeepSeek** — suivent une seule
règle. Aucun chiffre estimé ou inventé : une source dont les transcripts n'exposent pas d'utilisation par requête
reste à 0.

| Métrique | Définition |
| --- | --- |
| Token | Total des tokens traités par requête (**succès de cache inclus, sans double comptage**) : Claude Code / Cursor additionnent les champs détaillés (Claude déduplique par `message.id`) ; WorkBuddy / Codex / Doubao Work / DeepSeek lisent le `total_tokens` officiel (les succès de cache sont déjà inclus dans l'entrée et ne sont pas ajoutés une seconde fois) |
| Temps de travail | Activités réelles adjacentes à <= 30 min d'intervalle fusionnées en un segment ; somme affichée comme « historique XX min · aujourd'hui XX min » à côté des tokens |
| Début d'inactivité | Mesuré depuis la **fin du dernier travail** (`lastWorkEndAt`), pas depuis la création de la session ; attendre un collègue compte toujours comme du travail |
| Crédits consommés | Depuis `session_usage.credit_json`, regroupés par heure de requête en jours locaux et affichés comme `XX分` dans la barre supérieure (WorkBuddy uniquement pour l'instant) |
| Attribution de salle | Correspondance du plus long chemin sur `cwd` / `space_id` / `project_roots` réels ; glisser une session déplace le personnage immédiatement |
| Total de la salle | Couvre **toutes les sessions historiques sous ce `cwd`**, y compris supprimées ou archivées, pas seulement le personnage assis là ; les détails séparent « propre / sous-agents » |
| Parent + sous-agents | Le total du personnage parent inclut le travail des sous-agents ; les sous-agents portent leur badge `SUB` et entrent dans le classement, qui les ajoute et les retire en direct |
| Cadence de rafraîchissement | 200 ms pour la base + observateurs de fichiers ; sondage d'utilisation toutes les 5 minutes avec « actualisé il y a X » en haut à droite |
| Fenêtre d'admission | Sessions ouvertes au cours des **30 derniers jours** (configurable par outil via `OFFICECREW_*_DAYS`) |

**Limites de lecture.** WorkBuddy, Codex et Claude Code exposent la machine à états complète, sous-agents,
utilisation et actions approuvées. Cursor, TRAE CN, Doubao Work et DeepSeek sont **en lecture seule** — pas de
messages bidirectionnels, d'approbation de permissions, d'états détaillés de shell en attente ni de personnages
distincts pour les sous-agents ; les transcripts TRAE CN sont chiffrés, donc les tokens restent à 0 sans estimation ;
les crédits consommés n'existent que pour WorkBuddy.

### Sources et différences par outil

Les sept outils suivent les mêmes règles, les mêmes fenêtres d'entrée et de départ et la même cadence de
rafraîchissement, mais diffèrent par la source de données, l'attribution des salles, l'état en direct et les actions
possibles. La barre supérieure les affiche toujours dans l'ordre **Codex → Claude Code → WorkBuddy → Cursor →
TRAE CN → Doubao Work → DeepSeek**, et l'Aide (?) comporte un chapitre dédié à chacun.

| Outil | Source locale en lecture seule | Attribution de salle | Entrée et état en direct |
| --- | --- | --- | --- |
| **Claude Code** | `sessions/<pid>.json` et transcripts de `projects/` sous `~/.claude`, `~/.claude-*` | `cwd` réel | 30 jours ; registre + transcripts alimentent la machine à états complète (au travail / a besoin de vous / attend le shell / inactif) |
| **Codex** | `sessions/`, `archived_sessions/` et `thread-writer-locks/` sous `~/.codex`, `CODEX_HOME` ou `~/.codex*` | `cwd` réel (partage la salle avec Claude Code sur le même dossier) | 30 jours ; sans hooks, chaque étape apparaît une fois terminée ; avec hooks, état en direct et « a besoin de vous » |
| **WorkBuddy** | `workbuddy.db` et `projects/*.jsonl` sous `~/.workbuddy` | Espace / `space_id` / `project_roots` par plus long chemin | 30 jours ; sessions de la barre latérale (dont la dernière exécution de chaque groupe d'automatisation) ; observateur BD à 200 ms pour renommages, suppressions et déplacements |
| **Cursor** | `~/.cursor/projects/<slug>/agent-transcripts` | `cwd` réel décodé depuis le slug du projet | 30 jours ; « au travail » si une écriture a eu lieu dans les 2 dernières min, sinon « inactif » |
| **TRAE CN** | `~/.trae-cn`, `workspaceStorage`, événements de hooks et journaux de commandes | Association par espace de travail | 30 jours ; « au travail » si une écriture a eu lieu dans les 2 dernières min, sinon « inactif » |
| **Doubao Work** | Sessions et IndexedDB sous `Application Support/DoubaoWork`, plus `trajectory.jsonl` | Dossier réel du projet | 30 jours ; « au travail » si une écriture a eu lieu dans les 2 dernières min, sinon « inactif » |
| **DeepSeek** | `session.vN.jsonl(.zstd)`, `workspace.json` et `session_projcache` sous `~/.dsh` (ou `DSH_HOME`) | `cwd` réel | 30 jours ; « au travail » si une écriture a eu lieu dans les 2 dernières min, sinon « inactif » ; le corps zstd n'est pas indexé pour les messages |

| Outil | Sous-agents | Tokens / temps de travail | Crédits | Approbation depuis le bureau | Messages depuis le bureau | Terminal et terminal interactif |
| --- | --- | --- | --- | --- | --- | --- |
| **Claude Code** | Personnages `SUB` dédiés ; le parent cumule propre + sous-agents | Succès de cache inclus ; temps par intervalles d'activité <= 30 min | — | Permissions et questions (`PermissionRequest` hook / mod) : approuver, refuser ou répondre dans le terminal | Oui (`officecrew-mensagens` mod) | Terminal en direct + historique ; `OFFICECREW_PTY=1` active le terminal interactif, la reprise, la fermeture et la création de sessions |
| **Codex** | Personnages `SUB` dédiés ; le parent cumule propre + sous-agents | Succès de cache inclus ; Ma journée compte les tokens, pas le coût | — | Avec hooks, attend jusqu'à 25 s ; le refus exige un motif ; pas de « toujours autoriser » ni « interrompre » ; les questions de Codex se répondent dans Codex | Oui (`codex queue` ; `npm run codex:bridge` sur Mac avec Docker) | Terminal en direct + historique ; pas de PTY interactif |
| **WorkBuddy** | Personnages `SUB` dédiés (uniquement ceux écrits dans les 90 dernières s ou bloqués sur un outil) ; le parent cumule | Succès de cache inclus ; usage du parent séparé en « propre / sous-agents » | Solde de crédits (interrogation en lecture seule de l'app de bureau connectée) + `session_usage.credit_json` consommé sur 30 jours / 7 jours / aujourd'hui par heure de requête en jours locaux | Non | Non (continuez dans WorkBuddy) | Terminal en lecture seule + historique |
| **Cursor** | Pas de personnage dédié | Tokens avec succès de cache + temps, regroupés par jour local | — | Non | Non | Terminal en lecture seule + historique |
| **TRAE CN** | Pas de personnage dédié | Transcripts chiffrés : tokens à 0 sans estimation ; temps d'après les événements et journaux de commandes en clair | — | Non | Non | Résumés et sortie de commandes en lecture seule + historique |
| **Doubao Work** | Pas de personnage dédié ; la consommation des sous-agents s'ajoute à la session parente | Tokens avec succès de cache + temps depuis `trajectory.jsonl` | — | Non | Non | Terminal en lecture seule + historique |
| **DeepSeek** | Pas de personnage dédié | Tokens avec succès de cache + temps, regroupés par jour local | — | Non | Non | Terminal en lecture seule + historique (corps zstd non indexé pour les messages) |

Les sept outils alimentent l'utilisation sur 30 jours / 7 jours / aujourd'hui et les quatre classements quotidiens
(tokens historiques, temps historique, tokens du jour, temps du jour) plus celui des inactifs du jour ; l'ordre
d'affichage ne change pas avec l'ordre de chargement. Les **variantes CLI** (WorkBuddy CLI / TRAE CLI / Doubao CLI)
sont détectées dans des dossiers de données distincts et n'entrent que si ceux-ci diffèrent des dossiers de bureau,
afin d'éviter les doublons ; voir `OFFICECREW_WORKBUDDY_CLI_DIR`, `OFFICECREW_TRAE_CLI_DIR` et
`OFFICECREW_DOUBAO_CLI_DIR`. Pour le périmètre des sources en conteneur, voir [Configuration](#configuration) et le
tableau des montages dans [Comment ça marche](#comment-ça-marche).

### Utilisation du forfait Claude Code (5 heures et semaine)

> Les comptes **Codex** sont pris en compte automatiquement (chaque dossier `~/.codex*` ou `CODEX_HOME` est un compte ; la
> lettre vient d'un `alias x='CODEX_HOME=… codex'`, s'il y en a un) et leur utilisation provient des fichiers de Codex ;
> voir [Codex](#codex). Le reste de cette sous-section concerne Claude Code.

Si vous utilisez plus d'un compte Claude Code (par exemple, un raccourci `c` avec `~/.claude` et un `d` avec
`CLAUDE_CONFIG_DIR=~/.claude-conta2`), Pixel Crew les affiche tous ensemble : chaque agent porte la pastille de son compte
et le haut de l'écran montre, pour chaque compte, le **pourcentage utilisé** de la session de 5 heures et de la semaine,
et **quand chaque limite se réinitialise**.

**Comment les comptes sont reconnus.** Chaque dossier de configuration de Claude Code est un compte : `~/.claude` et
tout `~/.claude*` contenant `projects/` ou `sessions/` (en plus de `CLAUDE_CONFIG_DIR`). Pour attribuer une lettre à
chacun, Pixel Crew lit dans les fichiers du shell (`~/.zshrc`, `~/.bashrc`…) **uniquement** les lignes `alias x='... claude ...'` :

```bash
alias c='claude'
alias d='CLAUDE_CONFIG_DIR=~/.claude-conta2 claude'
```

devient **Claude Code C** et **Claude Code D** (la pastille reste C et D). Seuls les raccourcis de 3 lettres maximum sont pris en compte ; un seul `~/.claude` sans raccourci s’appelle **Claude Code** avec la lettre C ; les comptes extra sans raccourci reçoivent A, B…

**D'où viennent les chiffres.** La méthode recommandée est le mod Pixel Crew (`npm run mod:install`, Claude Code 2.1.287+) :
dans chaque session, il reçoit de Claude Code lui-même les limites du forfait et ne garde que les pourcentages sur
5 heures et sur la semaine (et le moment où ils se réinitialisent) dans `~/.officecrew/usage/<conta>.json`. Les chiffres
arrivent après la prochaine réponse de chaque compte. Vérifiez avec `npm run mod:status`. Avec les versions antérieures
de Claude Code, la dérivation de statusline (`npm run usage:install`) fait la même chose via la commande de statusline,
dans le même fichier.

<details>
<summary><b>Détails de la dérivation et du cache de /usage</b></summary>

- `usage:install` (ancienne méthode) modifie, dans `<conta>/settings.json`, **seulement** le champ `statusLine.command` :
  la commande d'origine (ex. : `npx -y ccstatusline`) passe désormais par `node "<pasta do Pixel Crew>/scripts/statusline-tap.mjs" --
  <comando original>` (sous Windows, la commande d'origine tourne dans Git Bash, comme Claude Code la lancerait). Une
  copie du fichier est d'abord enregistrée dans `settings.json.officecrew-backup-<data>`. Si le compte n'avait pas de
  statusline, il en crée une qui ne fait que capturer l'utilisation. `npm run usage:install -- --dry-run` montre ce qui
  changerait sans rien écrire.
- La dérivation transmet le même JSON à votre statusline (sa sortie et son code de sortie restent inchangés) et
  n'enregistre **que** `{accountId, configDir, fetchedAt, five_hour, seven_day}` — ni prompts, ni coûts, ni chemins de
  projet. Tout échec de capture est ignoré : la statusline ne casse jamais à cause de Pixel Crew.

| Source | Fonctionnement |
| --- | --- |
| **Mod Pixel Crew** (recommandé) | En direct, comme décrit ci-dessus. Remplace la dérivation : `mod:install` retire la dérivation du compte. |
| Dérivation de statusline (Claude Code antérieur à 2.1.287) | En direct, via la commande de statusline, dans le même fichier. |
| Cache de `/usage` (toujours actif) | Claude Code enregistre le dernier résultat de la commande `/usage`. En mode Node, Pixel Crew le relit toutes les 60 s ; dans Docker, c'est la valeur lue lors du dernier `npm run docker:up` qui compte. Ne change que lorsque quelqu'un lance `/usage`. |

Les sources sont des fichiers locaux : aucune ne lit de mots de passe ou de tokens, ni ne fait d'appels réseau. C'est
toujours la source aux chiffres les plus récents qui l'emporte. Les chiffres de plus de 30 minutes apparaissent comme
**pas à jour** ; une fenêtre qui s'est réinitialisée depuis la collecte apparaît comme **—** jusqu'à l'arrivée de
nouveaux chiffres.

</details>

## Configuration

Tout fonctionne sans rien configurer. Les dossiers modifiés dans Réglages sont écrits dans `~/.officecrew/paths.json` ;
les variables d'environnement ont toujours priorité. Toutes utilisent le préfixe `OFFICECREW_` et peuvent figurer dans
`.env` (dans Docker, le `.env` à côté de `docker-compose.yml`). Documentation complète du serveur :
[`server/README.md`](../../server/README.md).

### Écoute et sécurité

| Variable | Valeur par défaut | Rôle |
| --- | --- | --- |
| `OFFICECREW_PORT` | `8181` | Port HTTP (dans Docker, le port publié sur l'hôte). |
| `OFFICECREW_HOST` | `127.0.0.1` | Interface du serveur en mode Node. Toute valeur autre que `127.0.0.1`/`localhost` désactive le terminal (et les approbations et messages depuis le bureau). |
| `OFFICECREW_BIND` | `127.0.0.1` | Docker uniquement (`.env`) : interface publiée. `0.0.0.0` ouvre au réseau local et désactive le terminal et toute action sur les sessions. |
| `OFFICECREW_ALLOWED_HOSTS` | — | Noms supplémentaires acceptés dans `Host`/`Origin` en plus de `localhost` et des IP (séparés par des virgules). |
| `OFFICECREW_TERMINAL` | actif (local uniquement) | `0` désactive terminal, approbations, messages et éditeur de personnage. Avec le port exposé ils sont déjà désactivés, sans possibilité de les réactiver. |
| `OFFICECREW_MENSAGENS` | actif (avec le terminal) | `0` désactive uniquement les messages depuis le bureau. |
| `OFFICECREW_PTY` | désactivé | `1` active le terminal interactif (ouvrir, reprendre et fermer des sessions Claude Code ; local uniquement et hors Docker) et **Nouvel agent** (aussi dans Docker via `npm run codex:bridge`). Lisez l'avertissement dans [Confidentialité et sécurité](#confidentialité-et-sécurité). |
| `OFFICECREW_PERMISSION_TIMEOUT` | `300` | Secondes d'attente du hook de permission pour une réponse depuis le bureau (5–1800). |
| `OFFICECREW_REMOTE_ALLOW` | `permissions` | Ce que peut faire le [téléphone avec connexion](#ouvrir-sur-le-téléphone-facultatif) : `permissions`, `messages`, `terminal`, `spawn` ou `none`. |
| `OFFICECREW_REMOTE_USER` / `OFFICECREW_REMOTE_PASSWORD_HASH` | — | Identifiant et hash scrypt écrits par `remote:setup`. |
| `OFFICECREW_REMOTE_PORT` / `OFFICECREW_REMOTE_BIND` | généré par `remote:setup` | Port HTTPS et adresse de l'accès distant. |
| `OFFICECREW_REMOTE_NAME` / `OFFICECREW_REMOTE_DOMAIN` / `OFFICECREW_REMOTE_HTTP_PORT` | généré par `remote:setup` | Nom mDNS `<nom>.local`, domaine propre du certificat et port HTTP de redirection lorsque le port distant est 443. |

### Dossiers des outils et fenêtres d'admission

| Variable | Valeur par défaut | Rôle |
| --- | --- | --- |
| `OFFICECREW_WORKBUDDY_DIR` / `OFFICECREW_WORKBUDDY_DAYS` | `~/.workbuddy` / `30` | Racine des données et fenêtre d'admission de WorkBuddy. |
| `OFFICECREW_WORKBUDDY_CLI_DIR` / `OFFICECREW_TRAE_CLI_DIR` / `OFFICECREW_DOUBAO_CLI_DIR` | défaut selon la plateforme | Racines de données distinctes pour WorkBuddy CLI / TRAE CLI / Doubao CLI ; admises uniquement si différentes des dossiers de bureau. |
| `OFFICECREW_CLAUDE_DIRS` / `OFFICECREW_CLAUDE_DAYS` | détection auto / `30` | Dossiers de comptes (séparés par des virgules) et jours de Claude Code. |
| `OFFICECREW_CODEX_DIRS` / `OFFICECREW_CODEX_DAYS` | détection auto / `30` | Dossiers et jours de Codex. |
| `OFFICECREW_CURSOR_DIR` / `OFFICECREW_CURSOR_DAYS` | défaut de la plateforme / `30` | Racine et jours de Cursor. |
| `OFFICECREW_TRAE_DIR` / `OFFICECREW_TRAE_DAYS` | `~/.trae-cn` / `30` | Racine et jours de TRAE CN. |
| `OFFICECREW_TRAE_EVENTS` / `OFFICECREW_TRAE_WORKSPACES` | `~/.officecrew/trae-events` / défaut de la plateforme | Événements de hooks et workspaceStorage de TRAE CN. |
| `OFFICECREW_DOUBAO_DIR` / `OFFICECREW_DOUBAO_DAYS` | défaut de la plateforme / `30` | Racine et jours de Doubao Work. |
| `OFFICECREW_DEEPSEEK_DIR` / `OFFICECREW_DEEPSEEK_DAYS` | `~/.dsh` (ou `DSH_HOME`) / `30` | Racine et jours de DeepSeek. |
| `OFFICECREW_ACCOUNTS` | — | JSON pour personnaliser noms, lettres et couleurs des comptes. |

### Fonctions et apparence

| Variable | Valeur par défaut | Rôle |
| --- | --- | --- |
| `OFFICECREW_DATA_DIR` | `~/.officecrew` (Docker : `/data`) | Données propres (noms, timelapse, statistiques quotidiennes et `paths.json`). |
| `OFFICECREW_ATTACHMENTS_DIR` | `~/.officecrew/attachments` | Dossier des pièces jointes de Nouvel agent (dossier 700, fichiers 600). |
| `OFFICECREW_USAGE_DIR` | `~/.officecrew/usage` (Docker : `/usage`) | Fichiers d'utilisation écrits par le mod ou le tap de la statusline. |
| `OFFICECREW_TIMELINE` | actif | `0` désactive l'enregistrement du timelapse. |
| `OFFICECREW_LANG` | langue du système | Langue des textes générés par le serveur : `zh-CN`, `en`, `pt-BR`, `es`, `fr`. |
| `OFFICECREW_DEMO` | désactivé | `1` démarre en mode démonstration. |
| `OFFICECREW_CODEX` | actif | `0` désactive la source Codex. |
| `OFFICECREW_CODEX_BIN` / `OFFICECREW_CLAUDE_BIN` | `codex` / `claude` dans PATH | Exécutables pour la livraison de messages et le terminal interactif. |
| `OFFICECREW_WHISPER_BIN` / `OFFICECREW_FFMPEG_BIN` | auto | Exécutables pour la dictée locale. |
| `OFFICECREW_UPDATE_CHECK` | actif | `0` désactive la vérification de nouvelle version toutes les 6 h. |
| `OFFICECREW_UPDATE_REPO` | depuis `package.json` | Remplace le dépôt (`owner/name`) interrogé pour les nouvelles versions. |
| `OFFICECREW_WORLD` / `OFFICECREW_WORLD_URL` | désactivé / — | Exige `1` plus une URL `https://` ou `wss://` pour activer le World. |
| `OFFICECREW_WORLD_DEV` | désactivé | `1` autorise un serveur World local sans TLS. |
| `OFFICECREW_IN_DOCKER` | auto (`/.dockerenv`) | `1` indique que les PID appartiennent à l'hôte et ne sont pas vérifiés. |

**Dans Docker**, `OFFICECREW_PORT`, `OFFICECREW_BIND`, `OFFICECREW_ALLOWED_HOSTS`, `OFFICECREW_DEMO`,
`OFFICECREW_TERMINAL`, `OFFICECREW_MENSAGENS`, `OFFICECREW_CODEX`, `OFFICECREW_UPDATE_CHECK`, `OFFICECREW_LANG`,
`OFFICECREW_PTY`, `OFFICECREW_WORLD*` et `OFFICECREW_REMOTE_*` s'appliquent (dans `.env` ou l'environnement),
ainsi que `OFFICECREW_CLAUDE_DIRS`, `OFFICECREW_CODEX_DIRS`, `OFFICECREW_USAGE_DIR` et `OFFICECREW_ACCOUNTS`
(lus par `docker:up` sur l'hôte) ; le reste est fixé dans le conteneur. Options : `npm run docker:up -- --no-build`,
`npm run docker:down` et `npm run docker:logs`.

## Pixel Crew World

Pixel Crew World est une ville en ligne en pixel art où chaque Pixel Crew devient un immeuble, allumé en direct pendant que
les agents travaillent, et où chacun se promène avec un personnage. **Il est désactivé par défaut et sans serveur prédéfini** : il faut `OFFICECREW_WORLD=1` avec un
`OFFICECREW_WORLD_URL` `https://` ou `wss://` (avec `OFFICECREW_WORLD_DEV=1`, `http://127.0.0.1:<port>` ou
`http://host.docker.internal:<port>` est autorisé). **Rien ne sort de l'ordinateur tant que vous n'avez pas créé de compte**.
L'accès est accordé par liste d'attente.

**Captures de démonstration de World (ville et personnes fictives)**

| | | |
| --- | --- | --- |
| <img src="../../docs/screenshots/world-cidade.png" alt="La ville au crépuscule et mon immeuble" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>La ville au crépuscule et mon immeuble</sub> | <img src="../../docs/screenshots/world-cartao.png" alt="Fiche d'un immeuble voisin" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>Fiche d'un immeuble voisin</sub> | <img src="../../docs/screenshots/world-visita.png" alt="Visiter un voisin avec E" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>Visiter un voisin avec E</sub> |
| <img src="../../docs/screenshots/world-visita-painel.png" alt="Fiche de l'agent pendant la visite" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>Fiche de l'agent pendant la visite</sub> | <img src="../../docs/screenshots/world-social.png" alt="Roue de salutations" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>Roue de salutations</sub> | <img src="../../docs/screenshots/world-praca.png" alt="La place la nuit avec des feux d’artifice" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>La place la nuit avec des feux d’artifice</sub> |
| <img src="../../docs/screenshots/world-sem-conta.png" alt="Sans compte" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>Sans compte</sub> | <img src="../../docs/screenshots/world-lista-de-espera.png" alt="Liste d'attente" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>Liste d'attente</sub> | <img src="../../docs/screenshots/world-personagem.png" alt="Éditeur de personnage" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>Éditeur de personnage</sub> |
| <img src="../../docs/screenshots/world-predio.png" alt="Votre immeuble" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>Votre immeuble</sub> | <img src="../../docs/screenshots/world-enviado.png" alt="Ce qui a été envoyé" style="max-width:100%;height:auto;border-radius:6px" /><br><sub>Ce qui a été envoyé</sub> |


**Comment le configurer.** Aucun serveur n'est prédéfini : réglez `OFFICECREW_WORLD=1` et `OFFICECREW_WORLD_URL`
(uniquement `https://` ou `wss://`, sans chemin). La section apparaît dans la fenêtre **Pixel Crew World** (le bouton ville de la barre du haut) et ne fonctionne que depuis l'ordinateur
lui-même (jamais par le port du téléphone) ; le compte reste ici seulement, dans `~/.officecrew/world.json` (permission
600 ; dans Docker, dans le volume `/data`).

| Variable | Par défaut | À quoi ça sert |
| --- | --- | --- |
| `OFFICECREW_WORLD_URL` | (aucune) | Adresse du serveur du monde, uniquement `https://` ou `wss://` (sans chemin). Obligatoire : sans elle, le World reste désactivé. |
| `OFFICECREW_WORLD` | désactivé | `1` active tout le World (routes et interface) ; `0` le laisse désactivé et rien ne sort de l'ordinateur. |
| `OFFICECREW_WORLD_DEV` | désactivé | `1` accepte un serveur du monde local sans TLS : `http://127.0.0.1:<port>` (`npm run dev` l'accepte déjà) ou, depuis Docker, `http://host.docker.internal:<port>`. |

**Confidentialité.** Rien de votre travail ne sort de l'ordinateur. De l'immeuble ne sortent que le thème, un étage par
salle ouverte (avec un code aléatoire qui change chaque jour) et, pour chaque agent, principal ou sous-agent, l'outil,
le statut, l'apparence, un nom tiré au sort et la tranche de tâches terminées dans la journée. Chemins, noms de
projets, titres, commandes, messages, code, coût, modèle, branche et votre compte Claude ne sortent jamais. La liste
complète, champ par champ (en portugais) : [docs/world/privacidade.md](../../docs/world/privacidade.md). **Voir ce qui a été
envoyé**, sur la carte Votre immeuble, montre le JSON exact du dernier envoi, avec sa taille en octets et la réponse du
monde.

**Compte et liste d'attente.** Inscription avec e-mail, **nom de joueur** (3 à 20 caractères, unique dans le monde :
il vous est réservé pendant l'attente sur la liste et devient le nom du personnage) et mot de passe (12 caractères ou
plus ; les mots de passe ayant fuité sont refusés), code à 6 chiffres par e-mail et acceptation des Conditions
d'utilisation et de la Politique de confidentialité. Chaque compte entre dans une liste d'attente, et l'accès est ouvert
par lots : le Pixel Crew ouvert vérifie tout seul toutes les 30 minutes. Jusqu'à 3 ordinateurs par compte (**Appareils**,
avec révocation).

**Personnage.** Le nom de joueur choisi à l'inscription (modifiable ensuite, une fois tous les 30 jours), le même éditeur
d'apparence que les agents, 2 ou 3 traits de personnalité et une phrase de présentation de la liste (dans le monde, pas
de texte libre en dehors du nom). On peut le créer dès la liste d'attente.

**Immeuble.** Avec le compte validé et le personnage créé, l'immeuble monte tout seul (par WebSocket) et suit le bureau
en direct. La carte **Votre immeuble** montre la connexion, les étages, les agents, le dernier envoi et, quand le monde
refuse un envoi ou arrête l'immeuble (ancienne version, autre ordinateur, compte suspendu ou banni), la raison ; un
compte suspendu ou banni reçoit **Faire appel sur GitHub** (ouvre une issue sur `https://github.com/nebulac666/pixel-crew/issues`). Un immeuble marqué « non vérifié » (chiffres hors du
plausible, en cours d'examen) reste hors des classements et des mises en avant et affiche **Contester sur GitHub**.
Quand le monde est en maintenance, la carte le dit, et Pixel Crew réessaie tout seul.

**Visibilité.** En direct (étages, compteurs et statut de chaque personnage) ou **mode discret** (seulement allumé ou
éteint et le nombre d'étages) ; fermé aux visites ; cacher le pays ; les **tokens** de l'immeuble seulement par tranches
(jusqu'à 100 000, 1 million…), jamais le nombre ni le coût, et désactivables ; classement et compactages seulement si
vous les activez ; frapper à la porte (**Me prévenir quand on frappe à la porte**) aussi seulement si vous l'activez.

**Ville.** Le bouton **Monde**, dans la barre du haut, remplace le bureau par la ville : on marche avec les flèches/WASD
ou en cliquant, la carte de chaque immeuble montre étages, agents et état, et la minicarte est dans le coin ; en pause
ou hors du monde, votre immeuble reste éteint, mais vous pouvez vous promener dans la ville. En mode démonstration
(`?mock=1&world=approved&scene=city`, seulement des immeubles et des personnes fictifs) :
*la ville* et *la carte d'un immeuble*.

**Visites.** Près de la porte d'un immeuble, **Entrer (E)** vous fait entrer : le bureau du propriétaire en direct, avec
des salles aux noms fictifs et les agents dans leur statut du moment, en lecture seule (ni terminal, ni messages, ni
permissions, et rien du travail) ; un immeuble fermé aux visites ne se voit que de l'extérieur. Sur le vôtre, vous voyez
« N visiteurs en ce moment » (seulement le nombre, jamais qui). En mode démonstration :
*la visite* et *le panneau de la visite*.

**Social.** Dans la ville, sans aucun texte libre : **L** aime l'immeuble près de la porte, **G** ouvre la roue des
salutations (phrases toutes faites, traduites pour qui les lit) et **K** frappe à la porte de ceux qui l'acceptent ; la
carte de chaque personne propose Saluer, Bloquer et Signaler, et la minicarte mène à un immeuble par son code (« Aller à
HB-XXXX ») ou à n'importe quel immeuble allumé. À l'intérieur d'un immeuble, **J'aime** et **Laisser un tampon** à
l'accueil (un par immeuble et par jour). Sur la place, le thermomètre de l'objectif hebdomadaire de la ville et, quand
il est atteint, un feu d'artifice. Au bureau, la puce « ❤️ N aujourd'hui » et la carte « Pendant votre absence » avec
les visites, les j'aime et les tampons laissés à l'accueil (jamais qui) ; les personnes bloquées sont dans **Bloqués**,
avec **Débloquer**. En mode démonstration : *la roue des salutations* et
*la place avec le feu d'artifice*.

**Pause, quitter, supprimer.** **Pause** éteint l'immeuble tout de suite et garde le lot (après 30 jours en pause, il
disparaît de la carte ; 30 jours plus tard, il est retiré). **Quitter le monde** retire l'immeuble et libère le lot ; le
compte et le personnage restent, et revenir crée un nouvel immeuble. **Supprimer le compte** (dans **Compte et
données**, avec le code reçu par e-mail) retire l'immeuble et le profil du monde tout de suite, efface le compte, les
likes, les blocages, les signalements faits et les appareils de la base de données sous 7 jours (et des sauvegardes sous
30 jours au plus) et efface le `world.json` de cet ordinateur. Sans nouvelles de Pixel Crew pendant 7 jours, l'immeuble
disparaît de la carte et, 30 jours plus tard, il est retiré ; un e-mail prévient 3 jours avant (désactivable dans
**Compte et données**).

**Exporter.** **Télécharger mes données** (dans **Compte et données**) enregistre `officecrew-world-dados.json` avec ce
que le monde garde de votre compte : e-mail, dates, personnage, visibilité, appareils, immeuble, likes donnés, blocages
et signalements faits. Une fois par jour.

**Données véridiques.** Le World ne fonctionne que si les immeubles sont vrais : modifier Pixel Crew pour envoyer des
étages, agents, statuts, tokens ou personnages inventés ou gonflés enfreint les Conditions d'utilisation et fait bannir
le compte (le serveur vérifie la plausibilité de chaque paquet). Modifier Pixel Crew pour autre chose reste libre (Apache-2.0 ; Habblaud d'origine reste MIT).
Comment Pixel Crew parle au World (en portugais) : [shared/world/README.md](../../shared/world/README.md).

**Tester avec un serveur du monde local.** Pour qui développe le World, avec le serveur du monde qui tourne sur le même
ordinateur (par exemple, dans Docker, publié sur le port 4848) :

- Hors de Docker : `OFFICECREW_WORLD_URL=http://127.0.0.1:4848 npm run dev`.
- Avec Pixel Crew dans Docker : dans le `.env` de ce dossier, `OFFICECREW_WORLD_URL=http://host.docker.internal:4848` et
  `OFFICECREW_WORLD_DEV=1` ; ensuite, `npm run docker:up`, qui se termine par la ligne du World
  (`Pixel Crew World : activé : http://host.docker.internal:4848`, ou pourquoi il est resté désactivé). Le
  `docker-compose.yml` relie déjà `host.docker.internal` à l'hôte (`extra_hosts` avec `host-gateway` ; Docker Desktop a
  déjà ce nom). Sous Linux, le serveur du monde doit écouter sur une interface que le conteneur atteint (`0.0.0.0` ou
  l'IP du pont Docker) : un port publié seulement sur le `127.0.0.1` de l'hôte ne répond pas par `host-gateway`.
- Sans TLS, seulement avec `OFFICECREW_WORLD_DEV=1` (ou `--dev`) et seulement pour `127.0.0.1` et `host.docker.internal` ;
  sinon, uniquement `https://` ou `wss://`. Le serveur du monde doit accepter le nom utilisé dans l'URL comme hôte du
  jeu (sinon il répond `421`).

À quoi ressemble la section, en mode démonstration (`?mock=1&world=logged_out`, `waiting` ou `approved` ; en
portugais) : *sans compte*, *liste d'attente*,
*personnage*, *Votre immeuble* et
*ce qui a été envoyé*.

## Comment ça marche

```text
Fichiers/bases locaux de session (lecture seule)
  ├─ WorkBuddy / Codex / Claude Code / Cursor / TRAE CN / Doubao Work / DeepSeek
  └─ 200 ms base + observateurs de fichiers + sondage d'utilisation toutes les 5 min
        ↓
  server/sources/  admission, noms, salles, machine à états, tokens / temps / crédits
        ↓
  server/model/office.ts  instantané du bureau
        ↓  SSE /api/stream
  client/  bureau pixel, panneau, classements quotidiens, calendrier, simulation sociale
```

- **Qui est dans le bureau :** tant qu'une session est ouverte, Claude Code tient à jour `sessions/<pid>.json` avec le
  projet et le statut (occupé, inactif, en attente de vous ou en attente d'un shell en arrière-plan). C'est ce qui
  décide qui apparaît et ce que fait chacun.
- **Shells en cours :** dans les transcripts, chaque `Bash` en arrière-plan (ou commande longue au premier plan) devient
  un « shell » avec un libellé et un chronomètre, jusqu'à l'arrivée de la notification indiquant qu'il s'est terminé, a
  échoué ou a été interrompu.
- **Vie sociale :** les groupes, les personnalités et les pièces sont une simulation du navigateur (`client/src/world/social/`),
  sans aucun effet sur les vrais agents. La personnalité découle de la graine de chaque agent (elle est la même dans
  n'importe quel navigateur) ; les porte-monnaie sont stockés dans le `localStorage` du navigateur.
- **Ce que fait chacun :** le serveur suit la fin des transcripts (`.jsonl`) des sessions ouvertes et traduit chaque
  appel d'outil en une activité, avec une icône, dans la langue du serveur (voir [Langues](#langues)). Il en tire aussi
  les tâches, le titre, le modèle et les statistiques.
- **Sous-agents :** les transcripts dans `<sessão>/subagents/` (y compris ceux des workflows) deviennent des personnages
  liés à l'agent qui les a appelés.
- **GitHub :** les PR, les pushs, la CI et les releases proviennent des mêmes lignes du transcript (la commande et sa
  sortie, ou le `gitOperation` que Claude Code enregistre lui-même) ; rien n'est demandé à GitHub.
- **Le dessin :** le navigateur reçoit l'état par SSE et dessine tout sur un canvas — personnages, meubles, sols et murs
  sont du pixel art **généré par code** ; en revanche, le logo, les illustrations et les tableaux aux murs ont été générés par IA.

<details>
<summary><b>Structure du code et API</b></summary>

```
shared/   types de protocole, libellés d'activité, textes en cinq langues (chinois simplifié source + quatre traductions), protocole World
server/   servidor HTTP + SSE: contas e uso, leitura das sessões e transcripts, modelo do escritório
client/   Vite: src/art (pixel art procedural), src/world (o escritório no canvas), src/ui (interface)
scripts/  build do servidor, docker-up, instaladores (mod, tap de statusline e hook de permissão) e screenshots
mod/      o mod do Pixel Crew e os plugins de permissões e de mensagens (plugins do Claude Code; marketplace em .claude-plugin/)
```

| Route | Description |
| --- | --- |
| `GET /api/stream` | SSE avec les événements `snapshot`, `feed` et `notice` (format dans `shared/types.ts`). |
| `GET /api/snapshot` | État actuel du bureau. |
| `POST /api/refresh` | Resynchronise immédiatement les sessions et les noms de salles et renvoie le dernier snapshot (bouton Actualiser). |
| `GET /api/agents/:id` | Détails d'un agent, avec jusqu'à 200 activités. |
| `GET /api/agents/:id/terminal` | SSE du terminal (événements `init` et `append`) ; en accès local uniquement. |
| `PUT /api/agents/:id/character` | Modifier le personnage : `{name, seed, parts}` enregistre le nom et l'apparence de l'agent principal comme personnage du projet (la salle) ; en accès local uniquement. |
| `DELETE /api/agents/:id/character` | « Revenir au tirage au sort » : supprime le personnage du projet et l'agent reprend le nom tiré au sort ; en accès local uniquement. |
| `GET /api/world/*` | État du World, pause/reprise/quitter, dernier envoi, compte et export (port local uniquement). |
| `GET /api/sessions/recent` | Historique : sessions des 7 derniers jours de tous les comptes (jusqu'à 150) ; en accès local uniquement. |
| `GET /api/sessions/:conta/:sessionId/terminal` | SSE de la conversation d'une session de l'historique (même protocole que le terminal) ; en accès local uniquement. |
| `GET /api/stats?day=AAAA-MM-DD` | Statistiques de Ma journée (temps par statut, projets, comptes, heures, attentes, tokens et coût). |
| `GET /api/stats/days` | Jours avec des statistiques (les 30 derniers). |
| `GET /api/timeline/days` | Jours enregistrés pour le timelapse, avec la taille et l'heure du premier et du dernier enregistrement. |
| `GET /api/timeline/:dia` | Chronologie d'un jour (`AAAA-MM-DD`), en JSONL (avec gzip). |
| `GET /api/health` | Santé : version, démonstration, Docker, terminal, réponse et envoi de messages depuis le bureau, sources et statut de l'utilisation de chaque compte. |
| `POST /api/demo` | `{"enabled": true \| false}` active ou désactive les agents simulés. |
| `POST /api/rooms/rename` | `{"id": sala, "name": nome}` renomme la salle (vide = retour au nom du dossier) ; le nom est enregistré dans `rooms.json`, dans le dossier de données. En accès local uniquement. |
| `GET /api/mod/summary` | Pour le mod de Claude Code : version, nombre d'agents, combien travaillent et qui a besoin de vous (sans la démo et, avec `?account=&session=`, sans la session elle-même). |
| `/api/permissions…` | Répondre depuis le bureau : le hook de permission enregistre la demande (permission ou question) et attend ; la page récupère le détail et décide ou répond. En accès local uniquement. |
| `/api/messages…` et `/api/mod/inbox…` | Envoyer des messages : la page met le message en file et suit sa remise ; le plugin `officecrew-mensagens` le récupère, le remet à la session et confirme. En accès local uniquement. |
| `POST /api/codex/events` | Événements des hooks de Codex (session ouverte, outil, validation, fin du tour). En accès local uniquement. |
| `/api/codex/bridge/poll` et `/ack` | `npm run codex:bridge` récupère les messages pour Codex et confirme leur remise. En accès local uniquement. |

Plus de détails sur le serveur dans [`server/README.md`](../../server/README.md).

</details>

<details>
<summary><b>Ce que Docker monte et pourquoi</b></summary>

| Hôte | Conteneur | À quoi ça sert |
| --- | --- | --- |
| `<conta>/sessions/` | `/claude/<conta>/sessions` (lecture seule) | Sessions ouvertes et leurs statuts. |
| `<conta>/projects/` | `/claude/<conta>/projects` (lecture seule) | Transcripts des sessions et des sous-agents. |
| `~/.codex/sessions/`, `archived_sessions/`, `thread-writer-locks/` | `/codex/...` (lecture seule) | Conversations et verrous des sessions ouvertes de Codex. |
| `~/.officecrew/usage/` | `/usage` (lecture seule) | Utilisation capturée par le mod (ou par la dérivation de statusline). |
| volume `officecrew-data` | `/data` | Données propres à Pixel Crew (noms des personnages, chronologie du timelapse et statistiques de Ma journée). |
| `~/.officecrew/remote-tls/server/` | `/remote-tls` (lecture seule) | Seulement après `npm run remote:setup` : le certificat et la clé du serveur du [téléphone avec connexion](#téléphone-avec-connexion-et-https-valider-les-demandes) (jamais la clé de la CA). |

Le dossier du compte n'est **jamais** monté en entier (il contient les identifiants et les configurations). Le conteneur
tourne avec un utilisateur sans privilèges, un système de fichiers en lecture seule, sans capabilities supplémentaires et
avec `no-new-privileges`. Les métadonnées des comptes (lettre, e-mail, organisation) sont lues sur l'hôte par
`docker:up` et transmises au conteneur. Dans Docker, seules les sources Claude Code et Codex sont actives ;
WorkBuddy, Cursor, TRAE CN, Doubao Work et DeepSeek sont lus en mode Node.

</details>

## Confidentialité et sécurité

- **Lecture seule :** Pixel Crew n'écrit jamais dans les dossiers de sessions des outils. Les exceptions sont les installateurs,
  que vous lancez vous-même : `npm run mod:install` / `mod:uninstall` utilise `claude plugin` lui-même (qui enregistre le
  marketplace et les plugins dans le `settings.json` et dans `<conta>/plugins/`) et, à l'installation, retire l'ancienne
  dérivation et l'ancien hook avec sauvegarde ; avec l'ancienne méthode, `npm run usage:install` / `usage:uninstall` ne
  modifie que le `statusLine.command` du `settings.json`, et `npm run hooks:install` / `hooks:uninstall`, que la liste
  `hooks.PermissionRequest` — toujours avec une sauvegarde préalable.
- **Le mod :** il tourne dans chaque session de Claude Code, avec vos permissions (comme tout mod), et ne fait que ce qui
  est listé dans [`mod/README.md`](../../mod/README.md) — `claude plugin validate mod/officecrew` affiche les événements et les
  appels, sans rien exécuter. Il n'enregistre que les pourcentages d'utilisation sur 5 heures et sur la semaine (et le
  moment où ils se réinitialisent) dans `~/.officecrew/usage/<conta>.json` ; pour la ligne « a besoin de vous » et
  `/officecrew`, il ne parle à Pixel Crew que sur `127.0.0.1`. Il ne lit pas la conversation, n'appelle pas le modèle et
  n'envoie rien hors de l'ordinateur. Il est lu depuis ce dossier : ce qui s'y trouve (y compris après un `git pull`)
  est ce qui s'exécute. Le plugin de messages (`officecrew-mensagens`) est séparé justement parce qu'il agit : il tape dans
  la session ce que vous avez envoyé depuis le bureau.
- **Local uniquement, par défaut :** le serveur n'accepte que les connexions venant de l'ordinateur lui-même ; ouvrir
  l'accès au réseau local est facultatif. Il n'y a pas de télémétrie. Le seul appel externe est la vérification de
  nouvelle version : toutes les 6 heures, une requête anonyme, sans token, à l'API publique de GitHub
  (`api.github.com/repos/nebulac666/pixel-crew/releases/latest`). Elle n'envoie rien sur vos sessions ; GitHub ne voit que
  votre IP et la version utilisée, qui figure dans le `User-Agent`.
  `OFFICECREW_UPDATE_CHECK=0` désactive la requête.
  [Pixel Crew World](#pixel-crew-world) (désactivé par défaut) n'envoie quelque chose au serveur du monde qu'après la création
  du compte et l'ouverture de session, et seulement ce qui figure dans [ce qui sort](../../docs/world/privacidade.md) (en
  portugais) ; `OFFICECREW_WORLD=0` désactive tout.
  Le [téléphone avec connexion](#téléphone-avec-connexion-et-https-valider-les-demandes) aussi : il n'existe qu'après `npm run remote:setup`.
- **Sans identifiants :** Pixel Crew ne lit ni mots de passe ni tokens d'accès. Du `.claude.json` de chaque compte, il
  n'utilise que l'e-mail, l'organisation et le cache de `/usage` ; l'utilisation en direct vient du mod (ou de la
  dérivation de statusline).
- **Secrets masqués :** les tokens et mots de passe au format connu (`Bearer`, `-u usuário:senha`, `TOKEN=`, clés
  `sk-…`, `ghp_…`, `AKIA…`, JWT, mots de passe dans les URL) deviennent `***` avant d'arriver au navigateur.
- **Protégé contre les sites malveillants :** le serveur refuse les adresses qui ne sont pas `localhost`/IP (DNS
  rebinding) et les `POST` venant d'autres origines (CSRF), et empêche l'intégration de la page dans d'autres sites.
- **Terminal local uniquement :** la conversation complète des sessions (et l'historique des sessions terminées, avec
  leurs titres) ne sort du serveur que si Pixel Crew est accessible uniquement depuis l'ordinateur lui-même
  (`OFFICECREW_HOST` local en Node ; `OFFICECREW_BIND` local dans Docker) — impossible de
  l'activer avec le port exposé — et chaque requête doit passer par `localhost`/`127.0.0.1` : les IP du réseau et les
  noms de `OFFICECREW_ALLOWED_HOSTS` (proxys, tunnels) sont refusés. Les secrets sont masqués et les textes longs tronqués
  avant d'arriver au navigateur ; en mode démonstration, la conversation est fictive. `OFFICECREW_TERMINAL=0` le désactive complètement.
  Seule exception : le [téléphone avec connexion](#téléphone-avec-connexion-et-https-valider-les-demandes), et seulement avec `terminal` dans `OFFICECREW_REMOTE_ALLOW`.
- **Chronologie du timelapse :** uniquement les résumés déjà affichés à l'écran (activité sur une ligne, statut, titres,
  utilisation des comptes, sans e-mails, commandes complètes ni conversations), enregistrés dans `~/.officecrew/timeline/`
  et supprimés au bout de 7 jours. `OFFICECREW_TIMELINE=0` désactive l'enregistrement.
- **Répondre depuis le bureau, en local uniquement :** valider ou refuser agit sur les sessions, cela suit donc le même
  verrou que le terminal (bind local, `Host` local, pas de proxys ni de tunnels) et n'existe qu'avec le hook de
  permission (celui du plugin `officecrew-permissoes` ou celui de l'ancienne méthode) installé par vous. Les réponses
  exigent du JSON et une origine locale (un site ouvert dans le navigateur ne peut pas les envoyer), le hook ne parle
  qu'à `127.0.0.1` et, dans le doute — Pixel Crew hors service, erreur, délai écoulé —, il se termine sans décider : c'est
  le terminal qui compte. La commande complète ou le diff ne sortent du serveur que pour qui a ouvert la page depuis
  l'ordinateur lui-même. « Toujours autoriser » n'applique qu'une règle que Claude Code lui-même a proposée pour cette
  demande. Attention : tout programme ou toute personne capable d'ouvrir `http://localhost:8181` sur cette machine peut
  aussi répondre ; sur des ordinateurs partagés avec d'autres utilisateurs, n'installez pas le hook
  (`npm run mod:install -- --sem-permissoes`).
  Exception : le [téléphone avec connexion](#téléphone-avec-connexion-et-https-valider-les-demandes) répond aussi (c'est son réglage par défaut) et voit la même commande ou le même diff.
- **Envoyer des messages, en local uniquement — avec un avertissement :** le message entre dans la session comme si vous
  l'aviez tapé, donc tout ce que l'agent peut faire à votre demande s'applique. Cela suit le même verrou (bind local,
  `Host` local, JSON et origine locale, si bien qu'un site ouvert dans le navigateur ne peut pas en envoyer), mais
  **n'importe quel programme de cette machine** qui parle à `http://localhost:8181` — y compris un agent qui exécute une
  commande — peut déposer un message pour une autre session qui a le plugin. Si cela ne vous convient pas (ordinateur
  partagé, agents qui tournent sans supervision), n'installez pas le plugin (`npm run mod:install -- --sem-mensagens`)
  ou désactivez-le avec `OFFICECREW_MENSAGENS=0`. Le texte des messages n'est pas enregistré : il disparaît du serveur dès
  qu'il est remis.
  Depuis le [téléphone avec connexion](#téléphone-avec-connexion-et-https-valider-les-demandes), seulement avec `messages` dans `OFFICECREW_REMOTE_ALLOW`.
- **Terminal interactif, sur activation — avec un avertissement :** avec `OFFICECREW_PTY=1`, le bureau ouvre Claude Code
  dans n'importe quel dossier, y tape (y compris `!comando`, qui s'exécute dans le shell) et ferme ou reprend des
  sessions ouvertes dans d'autres terminaux. Cela suit le même verrou que le terminal (bind local, `Host` local, pas de
  proxys ni de tunnels) et chaque requête doit venir de l'ordinateur lui-même, avec une origine locale (un site ouvert
  dans le navigateur ne peut pas en envoyer). Malgré tout, **n'importe quel programme de cette machine** qui parle à
  `http://localhost:8181` — y compris un agent qui exécute une commande — obtient ce pouvoir. Avant de mettre fin à un
  processus externe, Pixel Crew vérifie dans le registre des sessions et dans le système que ce PID correspond toujours à
  ce Claude Code (même démarrage et même exécutable). Sur des ordinateurs partagés ou avec des agents qui tournent sans
  supervision, laissez-le désactivé.
- **Téléphone avec connexion, sur activation :** n'existe qu'après `npm run remote:setup`. Un second port avec HTTPS
  (une CA locale qui ne signe que les noms `.local`, `localhost`, votre propre adresse et les IP privées), un
  identifiant et un mot de passe (seul le hash scrypt est conservé) ; la session est un cookie `HttpOnly`,
  `SameSite=Strict` et `Secure` signé avec HMAC. Sur ce port, ce qui est autorisé vient de `OFFICECREW_REMOTE_ALLOW` (par
  défaut, seulement répondre aux demandes de permission), jamais de l'en-tête Host ; les routes des hooks, des plugins
  et de l'auxiliaire de l'hôte, le terminal interactif, l'éditeur de personnage et le renommage des salles ne
  fonctionnent jamais par ce port. Qui a le mot de passe obtient ce que vous avez autorisé : choisissez-en un robuste
  et n'autorisez que le nécessaire. La clé de la CA reste dans `~/.officecrew/remote-tls/ca` et n'entre jamais dans le
  conteneur.
- **Nouvel agent, sur activation :** avec `OFFICECREW_PTY=1`, le bureau lance des sessions Claude Code avec la demande
  que vous avez écrite, dans le dossier que vous choisissez — le même avertissement que pour le terminal interactif
  s'applique. Les pièces jointes sont écrites dans `~/.officecrew/attachments/` (dossier 700, fichiers 600). Dans Docker,
  c'est l'auxiliaire de l'hôte (`npm run codex:bridge`) qui lance les sessions ; il ne lit les fichiers des livraisons
  que dans les dossiers de projet connus (ceux que Claude Code a dans `<conta>/projects`), le dossier temporaire et les
  pièces jointes.
- **Éditeur de personnage, en local uniquement :** enregistrer ou revenir au tirage au sort modifie le bureau et écrit
  dans `names.json`, cela suit donc le même verrou que le terminal (bind local, `Host` local, pas de proxys ni de
  tunnels) : sans lui, le crayon n'apparaît pas et le serveur répond `403`. Les modifications exigent du JSON et une
  origine locale. `OFFICECREW_TERMINAL=0` le désactive aussi.
- **Statistiques de Ma journée et classements quotidiens :** uniquement des chiffres agrégés (temps par statut,
  comptages, tokens, crédits, coût) avec les noms de projet, de compte et d'agent, conservés dans
  `OFFICECREW_DATA_DIR/stats/` pendant 30 jours — rien de la conversation.
- **Les sept sources :** Pixel Crew ne lit que les fichiers de session, bases de données et transcripts que WorkBuddy,
  Codex, Claude Code, Cursor, TRAE CN, Doubao Work et DeepSeek écrivent eux-mêmes, dans la fenêtre d'admission
  configurée. Cursor, TRAE CN, Doubao Work et DeepSeek sont en lecture seule : ni identifiants ni actions
  interactives ; les transcripts TRAE CN sont chiffrés et leurs tokens restent à 0 sans estimation. Voir
  [Sources et différences par outil](#sources-et-différences-par-outil).
- **Codex :** Pixel Crew ne lit que les conversations (`sessions/`, `archived_sessions/`) et les verrous des sessions
  ouvertes (`thread-writer-locks/`) ; dans Docker, seuls ces trois dossiers sont montés, en lecture seule. Il ne lit
  jamais `auth.json`, `config.toml`, l'environnement du shell (`shell_snapshots/`), l'historique des prompts, les
  journaux ni les bases de données de Codex, et n'affiche pas les identifiants du compte ChatGPT. `npm run codex:install`
  ne fait qu'ajouter des groupes dans `hooks.json` (avec sauvegarde ; ceux des autres applis restent à leur place) et
  écrit `~/.officecrew/codex-hook.json` ; la validation des hooks vous revient toujours, dans `/hooks`. Les hooks ne
  parlent qu'à `127.0.0.1`. Les messages à Codex appellent le même avertissement que ceux de Claude Code : n'importe
  quel programme de cette machine qui parle à Pixel Crew peut déposer un message dans la file d'une session.
- **Ce qui apparaît à l'écran :** des résumés des activités (outil, fichier, commande ou requête), les titres des
  sessions, les tâches et les statistiques (et, dans le terminal, la conversation). N'exposez pas le port sur des réseaux
  auxquels vous ne faites pas confiance.

## Développement

| Commande | Ce qu'elle fait |
| --- | --- |
| `npm run dev` | Serveur + Vite sur http://localhost:8181, avec rechargement automatique. |
| `npm run dev:client` | Vite seul, sur http://localhost:5173 (ouvrez avec `?mock=1` ; `/api` est redirigé vers le port 8181). |
| `npm run demo` | `npm run dev` avec le mode démonstration activé. |
| `npm run build` / `npm start` | Compile et lance la version de production. |
| `npm test` | Tests (Vitest). |
| `npm run typecheck` | Vérification des types du client, du serveur et des scripts. |
| `npm run i18n:check` | Garantit 3142/3142 clés en en / es / fr / pt-BR. |
| `npm run brand:check` | Vérifie la marque, le wordmark pixel de la barre, les sept noms d'outils, l'intégrité des README et tous les liens locaux. |
| `npm run verify` | Exécute typecheck, i18n:check, brand:check, test et build dans l'ordre (également utilisé par la CI). |
| `claude plugin test mod/officecrew` | Tests du mod (sans session, compte ni réseau) ; idem pour `mod/officecrew-mensagens`. |
| `claude plugin validate .` | Valide le marketplace (`.claude-plugin/marketplace.json`) ; avec `mod/officecrew`, `mod/officecrew-permissoes` ou `mod/officecrew-mensagens`, valide le plugin et liste les événements et les appels du mod. |
| `claude --plugin-dir mod/officecrew` | Ouvre une session avec le mod de ce dossier, sans l'installer (modifiez-le puis lancez `/reload-plugins`). |
| `npm run mod:status` | Affiche, par compte, le marketplace, les plugins et les versions installées. |
| `npm run demo:timeline` | Génère une chronologie fictive (simulateur du mode démonstration) pour le timelapse. |
| `npm run release` | Publie la version du `package.json` sur GitHub (tag et release avec les notes du `CHANGELOG.md`). |

Pour prendre des captures d'écran sans ouvrir votre navigateur, `scripts/shot.mjs` utilise un Chromium headless isolé
(Playwright). La première fois, téléchargez le navigateur (une seule fois suffit) : `npx playwright-core install chromium-headless-shell`.

```bash
node scripts/shot.mjs 'http://localhost:8181/?mock=1&speed=3' /tmp/officecrew.png --size 1400x900 --wait 4000
```

Dans la console du navigateur, `officecrew.world.debug` propose des outils pour tester des scènes (ex. :
`officecrew.world.debug.setHour(21)` pour voir la nuit). Pour fixer l'heure dès l'ouverture, utilisez `?hora=21:30` dans l'URL.

**Timelapse avec des données fictives uniquement** (ex. : pour enregistrer un GIF) : `npm run demo:timeline` lance le
simulateur du mode démonstration hors ligne et enregistre une journée entière (par défaut, hier de 9 h à 19 h, avec une
matinée chargée, un déjeuner plus calme et un pic l'après-midi) dans `<tmp>/officecrew-demo/timeline/`. Lancez ensuite un
Pixel Crew qui ne lit que ce dossier et n'affiche pas vos sessions, puis ouvrez le Timelapse :

```bash
npm run demo:timeline -- --data-dir /tmp/officecrew-demo        # opções: --date, --start 8:30, --hours, --sessions, --seed
mkdir -p /tmp/officecrew-demo/vazio
OFFICECREW_DATA_DIR=/tmp/officecrew-demo OFFICECREW_TIMELINE=0 OFFICECREW_CLAUDE_DIRS=/tmp/officecrew-demo/vazio \
  OFFICECREW_PORT=4848 npm start                                 # depois de npm run build; abra http://localhost:4848
```

`OFFICECREW_TIMELINE=0` évite d'écrire dans ce dossier ; avec l'enregistrement activé, les jours de plus de 7 jours sont supprimés.

**Publier une version :** chaque version a sa section dans [`CHANGELOG.md`](../../CHANGELOG.md), avec ce qu'elle apporte.
Pendant le travail, notez les changements sous « Não lançado » (non publié). Pour publier :

1. Augmentez le numéro avec `npm version minor --no-git-tag-version` (ou `patch`, pour une version qui ne contient que des corrections).
2. Remplacez « Não lançado » par la version et la date (`## [0.3.0] - AAAA-MM-DD`), laissez un « Não lançado » vide
   au-dessus et mettez à jour les liens de la fin. `npm test` échoue si la version du `package.json` n'a pas de section.
3. Faites le merge dans `main` et lancez `npm run release` (nécessite [`gh`](https://cli.github.com/) authentifié ; `-- --dry-run`
   affiche seulement les notes). Le script crée le tag `v0.3.0` et la release avec le texte de la section. À partir de
   là, les utilisateurs de Pixel Crew voient le badge **Nouvelle version**.

## Dépannage

<details>
<summary><b>Le bureau est vide</b></summary>

Seules les sessions **ouvertes** de Claude Code apparaissent. Vérifiez qu'il y en a une en cours et que le compte a été
détecté dans `http://localhost:8181/api/health`. Si les dossiers des comptes se trouvent ailleurs, utilisez
`OFFICECREW_CLAUDE_DIRS=/caminho/conta1,/caminho/conta2`.

</details>

<details>
<summary><b>L'utilisation s'affiche comme « pas de données » ou « pas à jour »</b></summary>

Lancez `npm run mod:install` (ou, avec Claude Code antérieur à 2.1.287, `npm run usage:install`) et vérifiez avec
`npm run mod:status` (ou `npm run usage:status`). Les chiffres arrivent après la prochaine réponse dans une session ouverte
de ce compte ; dans une session ouverte avant l'installation, lancez `/reload-plugins` ou rouvrez la session. Un **—** à
la place du pourcentage signifie que la fenêtre s'est réinitialisée depuis la dernière collecte.

</details>

<details>
<summary><b>Le mod ne se charge pas dans une session</b></summary>

Lancez `npm run mod:status` : il affiche la version de Claude Code (le mod nécessite la 2.1.287 ou plus récente) et, par
compte, si le marketplace pointe vers ce dossier et si les plugins sont installés et activés. Dans une session ouverte
avant l'installation, lancez `/reload-plugins` ; `/plugin` affiche, sous les onglets, les mods chargés (ex. :
`1 mod active · officecrew`). Les mods ne tournent pas avec `"disableAllHooks": true` dans le `settings.json` du compte ni avec
`claude --safe-mode`.

</details>

<details>
<summary><b>« Le port 8181 est déjà utilisé »</b></summary>

Un autre Pixel Crew (Node ou Docker) tourne déjà. Arrêtez-le (`npm run docker:down`, ou Ctrl+C dans le terminal de
`npm start`) ou utilisez un autre port : `OFFICECREW_PORT=4848 npm run docker:up` (Docker) ou `OFFICECREW_PORT=4848 npm start`
(Node).

</details>

<details>
<summary><b>Ça ne s'ouvre pas sur le téléphone</b></summary>

Vérifiez que vous avez créé le `.env` avec `OFFICECREW_BIND=0.0.0.0` et recréé le conteneur (`npm run docker:up -- --no-build`), que
le téléphone est sur le même Wi-Fi et que le pare-feu de l'ordinateur autorise les connexions sur le port 8181. Par IP,
ça marche directement ; pour l'ouvrir par un nom (ex. : `meu-mac.local`), ajoutez `OFFICECREW_ALLOWED_HOSTS=meu-mac.local`
(dans Docker, dans le même `.env`).

</details>

<details>
<summary><b>Le terminal ne s'ouvre pas</b></summary>

Le terminal n'existe que si Pixel Crew est accessible uniquement depuis l'ordinateur lui-même. Vérifiez que le `.env` ne
contient pas `OFFICECREW_BIND=0.0.0.0` (ou, en mode Node, que vous n'avez pas utilisé `OFFICECREW_HOST=0.0.0.0`) ni
`OFFICECREW_TERMINAL=0`, et ouvrez via `http://localhost:8181` (par l'IP du réseau ou par un nom de `OFFICECREW_ALLOWED_HOSTS`,
il est refusé). Dans Docker, un conteneur créé avant l'arrivée de cette fonction doit être recréé : `npm run docker:up`.
Le journal de démarrage (`npm run docker:logs`) indique si le terminal est activé et, s'il ne l'est pas, pourquoi.

</details>

<details>
<summary><b>La demande de permission (ou la question) n'apparaît pas dans le bureau</b></summary>

Lancez `npm run mod:status` : il indique, par compte, si le plugin `officecrew-permissoes` est installé et activé (et s'il
reste l'ancien hook à côté, ce qui ferait répondre deux mécanismes) et si Pixel Crew traite les demandes. Avec l'ancienne
méthode, `npm run hooks:status` indique si le hook est installé et pointe vers ce dossier. La demande n'est détournée
qu'avec une page de Pixel Crew ouverte via `http://localhost` (ou `127.0.0.1`) et avec le terminal activé (même verrou).
Les sessions ouvertes avant l'installation chargent le plugin avec `/reload-plugins` (ou à leur réouverture). Avec
l'ancienne méthode, si Pixel Crew utilise un autre port, réinstallez avec `npm run hooks:install -- --port <porta>`. Pour
les questions de l'agent, le plugin doit être celui de la 0.6.0 ou plus récent : lancez `npm run mod:install` après la
mise à jour.

</details>

<details>
<summary><b>Codex n'apparaît pas dans le bureau (ou apparaît avec du retard)</b></summary>

Le journal de démarrage (`npm run docker:logs`) indique combien de comptes Codex Pixel Crew a trouvés ; s'il n'en a trouvé
aucun, indiquez le dossier avec `OFFICECREW_CODEX_DIRS` (et relancez `npm run docker:up` : dans Docker, seuls les dossiers
qui existaient au moment du `docker:up` sont montés). Sans les hooks, Codex apparaît via ses fichiers, qui ne sont écrits
qu'après chaque étape : lancez `npm run codex:install`, **validez les hooks dans `/hooks` dans Codex** et vérifiez avec
`npm run codex:status`. Codex lance les hooks via le shell de connexion, qui peut avoir un vieux Node ; `codex:install`
choisit un Node 22+ et indique lequel (ou utilisez `--node <caminho>`). Une session de CLI tout juste ouverte n'apparaît
qu'au **premier message** : avant cela, Codex n'indique pas dans quel dossier elle se trouve (il crée seulement le verrou
de la session), et sans dossier, pas de salle.

</details>

<details>
<summary><b>La zone de message n'apparaît pas (ou reste en file)</b></summary>

La zone n'apparaît que pour les agents principaux dont la session a le plugin `officecrew-mensagens` connecté : lancez
`npm run mod:status` (il indique, par compte, si le plugin est installé et si Pixel Crew a les messages activés) et, dans
les sessions ouvertes avant l'installation, `/reload-plugins`. Sans le plugin, les détails de l'agent affichent l'astuce
d'installation. Les messages suivent le verrou du terminal et `OFFICECREW_MENSAGENS=0` les désactive ; le journal de
démarrage (`npm run docker:logs`) indique s'ils sont activés et, sinon, pourquoi. Un message qui reste **en file** puis
échoue avec « la session n'a pas récupéré le message » signifie que la session a cessé d'interroger Pixel Crew (elle a été
fermée, ou le plugin a été désactivé).

</details>

<details>
<summary><b>Dans Docker, une session fermée reste dans le bureau</b></summary>

Cela arrive si Claude Code a été arrêté de force sans supprimer sa propre entrée dans `sessions/` (dans Docker, impossible
de vérifier si le processus existe encore). En lançant avec Node (`npm start`), Pixel Crew vérifie les processus et cela
n'arrive pas.

</details>

<details>
<summary><b>Dans Docker, un compte situé hors de /Users n'apparaît pas</b></summary>

Docker Desktop ne partage que certains dossiers du Mac avec les conteneurs (par défaut `/Users`, `/Volumes`, `/private` et
`/tmp`). Ajoutez le dossier dans *Settings › Resources › File sharing*.

</details>

<details>
<summary><b>La page ne s'ouvre pas ou indique « execution capability expired »</b></summary>

Vérifiez que `npm run build` a été exécuté et que le service tourne. Lancé depuis un outil d'IA avec sandbox, il peut
hériter d'un identifiant temporaire ; utilisez `./start-clean.sh` enveloppé d'un double fork + setsid externe. En cas
de conflit de port, utilisez `OFFICECREW_PORT=8182 npm start`. Les journaux sont dans
`~/.officecrew/standalone.log` (Docker : `npm run docker:logs`).

</details>

<details>
<summary><b>La salle est incorrecte ou une session supprimée réapparaît</b></summary>

Les salles utilisent la correspondance du plus long chemin sur `cwd` / `space_id` / `project_roots`. Glissez la
session vers le bon projet dans Réglages ou pointez `OFFICECREW_*_DIR` / `OFFICECREW_*_DIRS` vers le bon dossier.
Suppressions, archivages, renommages et déplacements se synchronisent via observateurs de base et de fichiers toutes
les 200 ms ; vérifiez le badge « Trouvé » dans Réglages › Dossiers des outils.

</details>

<details>
<summary><b>L'utilisation affiche 0 token</b></summary>

Cette source n'expose pas d'utilisation par requête (par exemple, les transcripts TRAE CN sont chiffrés). Aucune
estimation par principe — voir [Comptes, utilisation et métriques unifiées](#comptes-utilisation-et-métriques-unifiées).

</details>

<details>
<summary><b>npm install échoue à cause de la version de Node</b></summary>

Exige Node >= 22.15 (22.23.2 de `.nvmrc` recommandé) pour `node:sqlite` et `zstdCompressSync` stables.

</details>

<details>
<summary><b>Il manque une traduction dans l'interface</b></summary>

Lancez `npm run i18n:check` pour trouver les clés manquantes ; tout nouveau texte visible doit utiliser
`tr('中文原文')` plus les quatre traductions.

</details>

<details>
<summary><b>Je veux repartir de zéro</b></summary>

`npm run docker:down`, puis `docker volume rm officecrew_officecrew-data` (supprime les noms enregistrés) et
`npm run docker:up`.

</details>

## Avertissement

Pixel Crew est un projet indépendant, **non affilié, parrainé ni approuvé par Anthropic, OpenAI, Tencent, Cursor,
TRAE, ByteDance, DeepSeek ni aucun autre fournisseur**. Les noms des outils servent uniquement à décrire la
compatibilité et restent des marques de leurs titulaires.

Pour afficher les agents, Pixel Crew lit uniquement les fichiers et bases locaux que ces outils écrivent sur votre
machine. Certains formats ne sont pas documentés et peuvent changer entre versions : après une mise à jour, Pixel Crew
peut cesser de fonctionner, totalement ou partiellement, jusqu'à adaptation.

## Crédits et licence

**Pixel Crew se tient sur les épaules de géants.** Il s'agit d'un fork modifié indépendant d'Pixel Crew par musenli
(Apache-2.0), lui-même dérivé d'Habblaud par Márcio Junior (MIT). Le projet d'origine a créé le bureau pixel, la
simulation sociale, le terminal et le cadre multi-outils ; Pixel Crew réécrit **WorkBuddy, Codex, Claude Code, Cursor,
TRAE CN, Doubao Work et DeepSeek** en une couche unifiée d'admission, d'utilisation et de synchronisation en temps
réel, et ajoute fournisseurs d'historique, classements quotidiens, calendrier des sessions et contrôle de marque et
de liens.

- [Apache-2.0](../../LICENSE), [NOTICE](../../NOTICE) et `licenses/` (attributions tierces : xterm.js, Pixelify Sans) sont conservés intégralement
- Chaque fichier modifié porte la mention `Modified 2026 by nebulac666 for Pixel Crew` ; la liste complète figure dans [MODIFICATIONS.md](../../docs/MODIFICATIONS.md)
- Les identifiants internes (`OFFICECREW_*`, nom du service Docker, plugins et `~/.officecrew`) sont conservés pour compatibilité ; Pixel Crew est un projet indépendant, sans lien avec les auteurs originaux
- Les images dans `client/public/assets` ont été générées avec IA pour ce projet et converties en pixel art par les scripts de `scripts/assets/`

## Vie sociale

Quand deux agents ou plus n'ont rien à faire — inactifs, ou en attente d'un shell depuis plus de 40 secondes —, ils
arrêtent de se promener seuls et se retrouvent. Personne ne se concerte : chaque personnage a une **personnalité**, des
**amis** et des **rivaux**, et c'est ce qui décide ce qu'il préfère faire, avec qui et ce qu'il dit. Celui qui attend un
shell ne quitte son bureau que pour rejoindre un groupe (seul, il reste devant son pop-corn) et emporte son sablier ;
quand la commande se termine — ou quand vous envoyez une nouvelle demande à quelqu'un —, il prévient la bande (« Oups,
on m'appelle ! 🏃 ») et retourne en courant à son bureau.

<p align="center"><img src="../../docs/screenshots/social-lounge.gif" alt="Salon avec trois groupes en même temps : télé sur le canapé, ping-pong et duel d'arcade (animé)" style="max-width:100%;height:auto;border-radius:6px" /></p>

### Les activités de groupe

| | Activité | Ce qui se passe |
| --- | --- | --- |
| 📺 | **Télé au salon** | Foot, feuilleton ou dessin animé, avec du pop-corn sur le canapé. Pendant le foot, les supporters fêtent le « GOL » qui clignote à l'écran (ou se lamentent du but adverse) ; pendant le feuilleton, petits cœurs et « J'y crois pas ! 😱 ». Les amateurs de siestes finissent par s'endormir sur le canapé. |
| 🎮 | **Jeux vidéo** | Deux sur le canapé, manette en main, la télé en écran partagé (course ou combat), en deux manches gagnantes, avec des provocations (« C'est quoi ce lag ?! ») et des supporters. |
| 👾 | **Arcade** | Duel sur les deux bornes du salon, en une seule partie. |
| 🏓 | **Ping-pong** | En 5 points, avec la balle qui va et vient, le score dans les bulles (« 3 × 2 🏓 ») et des supporters derrière la table. |
| ☕ | **Pause à la cuisine** | Chacun prend un café (ou de l'eau) et s'assoit à table : potins avec le nom des collègues (« Vous avez vu le commit de 晓雯 ? 👀 »), blagues (tout le groupe éclate de rire), boulot (« Déployer un vendredi ? 😈 ») et sujets liés au jour et à l'heure (« C'est vendredi ! 🎉 »). |
| 💬 | **Discussion** | Deux collègues debout dans un coin de l'accueil, de la cuisine ou du salon. |
| ✊ | **Chifoumi avec mise** | « Chi… fou… mi ! », les gestes apparaissent au-dessus des têtes, le gagnant fête ça et les pièces volent de l'un à l'autre ; le perdant fait la tête et, s'il a l'esprit de compétition, demande une revanche. En cas d'égalité, on rejoue. Ceux qui passent peuvent s'arrêter pour regarder. |
| 💄 | **Miroir des toilettes** | Rouge à lèvres ou peigne, avec le visage reflété dans le miroir et un éclat à la fin. Seul ou à deux (« Tu me prêtes ton peigne ? »). |

<table>
  <tr>
    <td width="50%"><img src="../../docs/screenshots/social-rps.png" alt="Chifoumi à l'accueil : gestes et pièces, avec des collègues qui regardent" style="max-width:100%;height:auto;border-radius:6px" /></td>
    <td width="50%"><img src="../../docs/screenshots/social-kitchen.png" alt="Quatre collègues discutant autour de la longue table de la cuisine avec leur café" style="max-width:100%;height:auto;border-radius:6px" /></td>
  </tr>
  <tr>
    <td><b>Chifoumi avec des pièces en jeu.</b> La mise dépend de la personnalité (les amateurs de paris misent gros, les radins misent peu) et ne dépasse jamais le solde de celui qui en a le moins.</td>
    <td><b>Pause à la cuisine.</b> Ceux qui parlent le plus sont les plus sociables ; les réactions dépendent du sujet (fou rire pour une blague, 👀 pour un potin).</td>
  </tr>
  <tr>
    <td><img src="../../docs/screenshots/social-mirror.png" alt="Deux collègues se préparant devant les miroirs des toilettes" style="max-width:100%;height:auto;border-radius:6px" /></td>
    <td><img src="../../docs/screenshots/social-drawer.png" alt="Section Vie sociale dans les détails de l'agent : ronde en cours, pièces, traits, réplique, amis et rivaux" style="max-width:100%;height:auto;border-radius:6px" /></td>
  </tr>
  <tr>
    <td><b>Au miroir.</b> Les coquets passent aux toilettes dès qu'ils le peuvent — et apparaissent dans le reflet.</td>
    <td><b>Dans les détails de l'agent.</b> Ce qu'il fait, son porte-monnaie, son score, sa personnalité, ses amitiés et ses rivalités (avec le bilan) et son relevé.</td>
  </tr>
</table>

### Personnalités

Chaque agent a 2 ou 3 traits, tirés au sort à partir de sa graine (c'est toujours la même personne, dans n'importe quel navigateur) :

🏆 Compétition · 🎲 Paris · 🎮 Jeux vidéo · 📺 Séries et télé · 🗣️ Commérages · 💄 Coquetterie · ☕ Caféine · 😂 Blagues · 🏓 Sport ·
🙈 Timidité · 💰 Économie · 😴 Siestes · 🧘 Calme · 📚 Lecture

Les traits changent ce que chacun choisit (l'amateur de séries allume la télé, le sportif propose un ping-pong), qui il
invite (les amis se cherchent ; les rivaux se défient aux jeux), ce qu'il dit et même qui joue le mieux. Chacun a aussi
une réplique culte (« C'est fait ! », « Au code ! »). Survolez un trait dans les détails de l'agent pour voir son effet.

### Pièces

Des pièces fictives (🪙), juste pour pimenter les paris :

| | |
| --- | --- |
| **Arrivée au bureau** | 🪙100 (sous-agents, 🪙30) |
| **Tâche terminée** (élément de la liste de tâches) | +🪙10 |
| **Demande traitée** (fin de tour) | +🪙5 |
| **Sous-agent qui a remis son résultat** | +🪙15 |
| **Paris** (chifoumi ; parties entre rivaux ou avec un amateur de paris) | ce que l'un perd va au gagnant |

Chaque gain apparaît sous la forme « +🪙10 » au-dessus de la tête ; les parties et les paris entrent dans le fil
d'activité. Le solde, le score et le relevé sont enregistrés dans le navigateur (chaque navigateur a sa propre économie :
c'est là que les paris sont tirés au sort) et sont oubliés trois jours après le départ de l'agent.

> Tout cela n'est que de la mise en scène de Pixel Crew : rien ne change pour les agents Claude Code, qui continuent de travailler normalement.

---

<p align="center">
  Fait avec ☕ et beaucoup d'agents <a href="https://code.claude.com">Claude Code</a>.
</p>
