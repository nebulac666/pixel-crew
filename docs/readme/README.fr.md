<!-- Modified 2026 by nebulac666 for Pixel Crew. Based on OfficeCrew by musenli (Apache-2.0); see NOTICE and docs/MODIFICATIONS.md. -->

<p align="center">
  <img src="../../client/public/assets/brand/logo-mark@4x.png" width="104" alt="Logo de Pixel Crew : un immeuble de bureaux en pixel art" />
</p>

<h1 align="center">Pixel Crew</h1>

<p align="center">
  <strong>Vos agents IA ne devraient pas se cacher dans des terminaux.</strong><br />
  Réunissez <b>WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work et DeepSeek</b> dans un même bureau pixelisé en direct-<br />
  voyez qui code, qui attend votre décision, qui a lancé des sous-agents et qui a traîné aujourd'hui.
</p>

<p align="center">
  <a href="../../README.md">简体中文</a> · <a href="README.en.md">English</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.es.md">Español</a> · <b>Français</b>
</p>

<p align="center">
  <img alt="Node.js 22.15+" src="https://img.shields.io/badge/node-%E2%89%A522.15-5fa04e?logo=node.js&logoColor=white" />
  <img alt="Zéro dépendance d'exécution" src="https://img.shields.io/badge/runtime%20deps-0-f08a3c" />
  <img alt="Sept outils unifiés" src="https://img.shields.io/badge/unified-7%20tools-8e44ad" />
  <img alt="Licence Apache-2.0" src="https://img.shields.io/badge/license-Apache--2.0-blue" />
</p>

<p align="center">
  <img src="../screenshots/overview.png" width="860" alt="Vue d'ensemble du bureau Pixel Crew : marque PixelCrew en haut, liste des salles et agents à gauche, salles associées à de vrais projets avec des personnages qui tapent, attendent et se reposent" />
</p>

<p align="center">
  <img src="../screenshots/office.gif" width="860" alt="Animation du bureau Pixel Crew : personnages au clavier, sous-agents portant le badge SUB et bulles d'appels d'outils en direct" />
</p>

---

## Sommaire

- [Pourquoi Pixel Crew](#pourquoi-pixel-crew)
- [À quoi ressemble le bureau](#à-quoi-ressemble-le-bureau)
- [Installation](#installation)
- [Intégrations optionnelles](#intégrations-optionnelles)
- [Ce que vous voyez](#ce-que-vous-voyez)
- [Interagir depuis le bureau](#interagir-depuis-le-bureau)
- [Définitions des données, sans ambiguïté](#définitions-des-données-sans-ambiguïté)
- [Outils pris en charge et limites de lecture](#outils-pris-en-charge-et-limites-de-lecture)
- [Vie sociale](#vie-sociale)
- [Pixel Crew World](#pixel-crew-world)
- [Autres fonctionnalités](#autres-fonctionnalités)
- [Confidentialité et sécurité](#confidentialité-et-sécurité)
- [Comment ça marche](#comment-ça-marche)
- [Configuration rapide](#configuration-rapide)
- [Développement et vérification](#développement-et-vérification)
- [Dépannage](#dépannage)
- [Avertissement](#avertissement)
- [Crédits et licence](#crédits-et-licence)

## Pourquoi Pixel Crew

Exécuter en parallèle WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work et DeepSeek, déléguer des sous-tâches puis s'absorber dix minutes obligeait à fouiller terminaux et bases de données pour savoir **qui a terminé, qui est bloqué, qui attend votre validation et où sont passés les tokens d'hier**.

Pixel Crew lit uniquement les fichiers de session locaux que ces outils écrivent déjà et les transforme en **tableau de bord spatial en direct** : chaque projet réel est une salle, chaque session un personnage nommé qui tape, lève la main et fait des pauses. Aucun plugin obligatoire, aucune modification des sessions, **lié à `127.0.0.1` par défaut**.

## À quoi ressemble le bureau

<p align="center">
  <img src="../screenshots/overview.png" width="860" alt="Vue d'ensemble du bureau Pixel Crew" />
</p>

- **L'immeuble** : un hall avec ascenseurs, une cuisine, des toilettes et un salon ; chaque projet ayant une session ouverte dispose d'une salle le long du couloir. Compteurs et usage en haut, salles et agents à gauche, fil d'activité en bas.
- **Détails du personnage** : cliquez pour voir l'activité en cours, les tâches avec progression, les sous-agents, la chronologie et les statistiques ; la barre supérieure agrège l'usage par compte et le fil défile avec les appels d'outils en direct.
- **Collaboration visible** : les sous-agents sont des collègues avec leur nom et un badge `SUB`. Ils arrivent par l'ascenseur, travaillent dans la salle du projet puis, une fois terminé, marchent jusqu'à l'agent qui les a appelés pour lui remettre le résultat (📦) avant de partir.
- **Besoin de vous** : lorsqu'un agent attend une permission ou une réponse dans le terminal, il se précipite à son bureau et lève la main, avec une alerte clignotante et une notification à l'écran (optionnellement avec son et notification navigateur). Vous pouvez approuver, répondre ou envoyer la consigne suivante directement.
- **En attente de shell** : quand l'agent finit son tour mais laisse une commande tourner (tests, build, déploiement…), il reste à son bureau avec un sablier au-dessus de la tête et une bulle affichant la commande et le temps écoulé. Il mange du pop-corn en regardant le terminal ; après 3 min il croise les bras et tourne sur sa chaise ; après 10 min il accumule des toiles d'araignée ; après 25 min il s'endort. À la fin, il fête avec des confettis — ou reçoit un nuage de pluie en cas d'échec.
- **Les lumières s'éteignent** : à la fermeture de la dernière session du projet, le dernier personnage va à l'interrupteur, éteint la lumière et part par l'ascenseur ; la salle est démontée et devient un jardin jusqu'à l'arrivée d'un nouveau projet. Si le jardin se retrouve entre deux salles, la salle la plus éloignée s'y déplace, sans trou dans l'immeuble.
- **Jour, nuit et téléphone** : le ciel des fenêtres et l'éclairage suivent l'heure locale ; l'interface s'adapte aux petits écrans avec un tiroir de salles et un panneau de détails qui monte du bas.
- **Mode Démo** : `OFFICECREW_DEMO=1 npm run dev` affiche des projets, personnes et comptes fictifs sans toucher aux sessions réelles.

> Les deux images ci-dessus sont des captures propres à Pixel Crew (avec la barre PixelCrew) ; le rendu exact de votre bureau dépend de votre machine.

## Installation

### Prérequis

- **Node.js >= 22.15** (`node:sqlite` et `zstdCompressSync` intégrés ; 22.23.2 issu de `.nvmrc` recommandé)
- macOS / Linux / Windows, avec au moins un des sept outils utilisés localement
- Zéro dépendance d'exécution (le serveur n'utilise que les modules intégrés de Node)

### Démarrage en 60 secondes

```bash
git clone https://github.com/nebulac666/pixel-crew.git
cd pixel-crew
npm install
npm run build
./start-clean.sh
```

Ouvrez **<http://127.0.0.1:8181>**.

### Modes de lancement

| Méthode | Commande | Quand l'utiliser |
|---|---|---|
| Lancement sandbox | `./start-clean.sh` | Efface `NODE_OPTIONS` et les identifiants temporaires du sandbox pour que Node accède au vrai système de fichiers |
| Lancement normal | `npm start` | Déjà compilé, sans injection de sandbox |
| Développement | `npm run dev` | Redémarre aux changements de source |
| Mode Démo | `OFFICECREW_DEMO=1 npm run dev` | Aperçu avec sessions simulées tant qu'il n'y a pas de vraies sessions |
| Docker | `npm run docker:up` | Monte uniquement les répertoires détectés, en lecture seule ; `npm run docker:down` arrête, `npm run docker:logs` suit les logs |
| Bureau (expérimental) | `npm run electron:dev` | Enveloppe Electron ; commandes de packaging dans `package.json` |

Pour laisser le service **détaché du terminal** dans un outil d'IA en sandbox, enveloppez `start-clean.sh` avec un double fork + setsid externe ; le script lui-même ne fait que nettoyer l'environnement puis `exec` le serveur.

### Accès depuis le téléphone (optionnel, avec connexion et HTTPS)

```bash
npm run remote:setup             # génère CA locale, certificat, utilisateur et hash scrypt du mot de passe dans .env
npm run remote:mdns              # annonce https://<name>.local (optionnel)
npm run docker:up -- --no-build  # recrée le conteneur pour publier le nouveau port (Docker)
npm run remote:setup -- --off    # désactive le port téléphone
```

Le second port propose HTTPS, un couple utilisateur/mot de passe et un cookie signé HMAC (`HttpOnly`, `SameSite=Strict`, `Secure`). Seul le hash scrypt est conservé ; la clé de la CA reste dans `~/.officecrew/remote-tls/ca` et n'entre jamais dans le conteneur. Les actions autorisées sur ce port dépendent de `OFFICECREW_REMOTE_ALLOW` (par défaut `permissions` ; aussi `messages`, `terminal`, `spawn`, `none`). Les routes de plugins, l'assistant hôte, l'éditeur de personnages et le renommage de salles ne fonctionnent jamais via le port téléphone.

### Ce que Docker monte

`npm run docker:up` détecte les comptes sur l'hôte et génère `docker-compose.override.yml` (non versionné) ne montant **que les répertoires de sessions et de transcripts, en lecture seule** : `sessions/` et `projects/` de Claude Code ; `sessions/`, `archived_sessions/` et `thread-writer-locks/` de Codex ; `~/.officecrew/usage/`. Le dossier du compte n'est jamais monté en entier (il contient identifiants et configuration), et `auth.json`, `config.toml`, logs et bases SQLite de Codex sont exclus. Le conteneur tourne en utilisateur non privilégié, système de fichiers en lecture seule, `cap_drop: ALL` et `no-new-privileges`.

### Mise à jour et désinstallation

```bash
git pull
npm install
npm run build
# Redémarrez le service ; les données sous ~/.officecrew sont conservées
```

Paramètres › À propos vérifie les nouvelles versions toutes les 6 heures (`OFFICECREW_UPDATE_CHECK=0` désactive). Pour désinstaller, arrêtez le service, lancez si besoin `mod:uninstall` / `hooks:uninstall` / `usage:uninstall` / `codex:uninstall` / `remote:setup -- --off`, puis supprimez le dossier du projet. `~/.officecrew` contient les noms affichés, le timelapse et les statistiques quotidiennes ; ne le supprimez que si vous voulez effacer ces données.

## Intégrations optionnelles

Les sept outils fonctionnent sans rien installer. Ces compléments n'écrivent que des fichiers locaux :

| Commande | Rôle |
|---|---|
| `npm run mod:install` | Installe le plugin Pixel Crew pour les comptes Claude Code (usage en direct, `/officecrew`, validation des permissions, messages) ; `mod:status`, `mod:uninstall` |
| `npm run mod:install -- --sem-permissoes` | Installe usage et messages sans traiter les permissions |
| `npm run mod:install -- --sem-mensagens` | Installe usage et permissions sans messages depuis le bureau |
| `npm run usage:install` | Sur Claude Code antérieur à 2.1.287, ajoute un tap sur la statusline pour capturer l'usage 5 h et hebdomadaire ; `usage:status`, `usage:uninstall` |
| `npm run hooks:install` | Sur les anciennes versions, installe le hook `PermissionRequest` pour approuver et répondre depuis le bureau ; `hooks:status`, `hooks:uninstall` |
| `npm run codex:install` | Installe les hooks Codex (session, outil, approbation, fin de tour) ; `codex:status`, `codex:uninstall` ; `npm run codex:bridge` fait le pont des messages dans Docker |
| `npm run remote:setup` | Configure un second port avec connexion et HTTPS pour le téléphone ; `remote:mdns` annonce l'adresse |

Le plugin requiert **Claude Code 2.1.287 ou plus récent** (`claude --version`). Les sessions déjà ouvertes le chargent avec `/reload-plugins` (ou en les rouvrant). Les installateurs historiques sauvegardent `settings.json` avant modification ; `mod:install` retire l'ancien tap et l'ancien hook pour éviter toute double capture ou double réponse. Les hooks Codex doivent être approuvés dans `/hooks` ; ils passent par le shell de connexion, donc l'installateur choisit un Node 22+ (ou `--node <chemin>`). Tous les installateurs pointent vers ce dossier : si vous le déplacez, relancez-les.

## Ce que vous voyez

- **Une seule règle pour sept outils** — WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work et DeepSeek partagent la fenêtre de 30 jours, les noms, les salles, la machine à états, la synchronisation en temps réel et le calendrier d'historique
- **États du personnage** — en train d'écrire (exécute des outils), en attente d'approbation (main levée), en attente de collègues, inactif (salon), hors ligne ; les bulles indiquent l'outil en cours et le motif d'attente, les sous-agents portent un badge `SUB`
- **Salles et bureaux** — chaque `cwd` / espace réel est une salle ; glissez une session vers un autre projet et le personnage déménage aussitôt ; renommage, suppression et archivage se synchronisent sans fantômes
- **Tokens vérifiables** — somme par requête de `input + output + cache_read_input + cache_creation_input` (cache inclus), regroupée par jour local en 30 jours / 7 jours / aujourd'hui
- **Totaux de salle par projet réel** — l'usage d'une salle couvre **toutes les sessions historiques sous ce `cwd`** (y compris supprimées/archivées), pas seulement le personnage actuellement assis ; les détails séparent « propre / sous-agents »
- **Classements quotidiens et tableau des flemmards** — tokens historiques, temps historique, tokens du jour, temps du jour, plus le classement de ceux qui ont le moins travaillé aujourd'hui, avec médailles et accès aux détails
- **Thèmes, jour/nuit et timelapse** — thèmes saisonniers, éclairage diurne et nocturne, enregistrement quotidien du timelapse (`OFFICECREW_TIMELINE=0` le désactive) ; effets sonores optionnels
- **GitHub dans le bureau** — lit les événements locaux des transcripts et affiche les PR fusionnées ou le CI en échec comme bannières et avis de bureau ; sans API ni token GitHub
- **Vraiment en temps réel** — surveillance base de données et fichiers à 200 ms + sondage d'usage toutes les 5 minutes ; ajouts, suppressions, archives, renommages et déplacements de projet se synchronisent aussitôt
- **Aucune estimation, aucune invention** — les sources sans usage lisible restent à 0 ; interface en Français, English, 简体中文, Português et Español avec 3142/3142 clés vérifiées par les tests

## Interagir depuis le bureau

Toute capacité qui **agit sur les sessions** (terminal, messages, validation des permissions, éditeur de personnages, terminal interactif) n'est activée que si le serveur écoute sur `127.0.0.1` et si `OFFICECREW_TERMINAL` n'est pas désactivé. Exposer le port au réseau désactive tout, sans possibilité de forcer le retour.

### États et détails

Ouvrez un personnage pour voir les appels d'outils, la transcription, la répartition d'usage (propre / sous-agents), l'heure de début, les tâches et sa section de vie sociale. En attente de permission, il lève la main avec une alerte clignotante ; en attente de shell, il affiche le sablier et le temps écoulé.

### Terminal en lecture seule

Consultez les transcripts de WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work et DeepSeek. Les tokens Bearer, `TOKEN=`, `sk-…`, `ghp_…`, clés `AKIA…`, JWT et mots de passe dans les URLs deviennent `***` avant d'atteindre le navigateur, et les textes longs sont tronqués. Servi uniquement en loopback depuis `localhost` / `127.0.0.1` ; les IP réseau et les noms de `OFFICECREW_ALLOWED_HOSTS` sont refusés.

### Approuver des permissions et répondre

Avec `mod:install` (ou l'ancien `hooks:install`), les demandes de permission et les questions arrivent dans le bureau avec la commande ou le diff complet : approuver, refuser ou répondre. En cas de doute (serveur arrêté, erreur, délai dépassé), le hook ne décide pas et laisse le terminal trancher. Délai par défaut : 300 secondes (`OFFICECREW_PERMISSION_TIMEOUT`). Sur un ordinateur partagé, installez avec `mod:install -- --sem-permissoes`.

### Envoyer des messages

Le message entre dans la session comme si vous l'aviez saisi : Codex utilise `codex queue`, Claude Code le plugin `officecrew-mensagens` ou `hooks:install`. Le texte n'est pas enregistré et disparaît du serveur dès la livraison. `OFFICECREW_MENSAGENS=0` désactive uniquement les messages. Attention : tout programme de cette machine capable d'atteindre `http://localhost:8181` — y compris un agent en cours d'exécution — peut laisser un message dans une session équipée du plugin ; ne l'installez pas sur un poste partagé ou avec des agents sans surveillance.

### Terminal interactif (désactivé par défaut)

`OFFICECREW_PTY=1` active la prise en main, la création et l'arrêt de sessions Claude Code dans n'importe quel dossier, y compris `!commande` dans le shell ; `OFFICECREW_CLAUDE_BIN` choisit l'exécutable. Local uniquement, hors Docker, avec les mêmes protections que le terminal. Avant d'arrêter un processus externe, le serveur vérifie que le PID est toujours ce Claude Code (même heure de démarrage et même exécutable). Sur un poste partagé, laissez-le désactivé.

### Personnages, salles et langues

- **Modifier un personnage** : nom affiché, lettre, couleur, traits et phrase fétiche, enregistrés dans `~/.officecrew/names.json` ; « revenir au hasard » restaure une identité aléatoire
- **Renommer une salle** : `POST /api/rooms/rename` enregistre dans `rooms.json` du dossier de données ; vide restaure le nom du dossier
- **Langue de l'interface** : basculez entre Français, English, 简体中文, Português et Español dans les Paramètres ; les textes du serveur suivent `OFFICECREW_LANG`
- **Dictée** : le champ de saisie accepte la voix en texte via Whisper / ffmpeg locaux ; renseignez `OFFICECREW_WHISPER_BIN` et `OFFICECREW_FFMPEG_BIN` si nécessaire

### Thèmes, sons, timelapse et Démo

Les Paramètres proposent thèmes saisonniers, jour/nuit, effets sonores et lecture du timelapse ; `OFFICECREW_TIMELINE=0` désactive l'enregistrement et les fichiers sont supprimés après 7 jours. Le mode Démo (`OFFICECREW_DEMO=1`) utilise des données fictives et n'entre jamais dans les statistiques réelles.

### GitHub dans le bureau et « Ma journée »

Les événements GitHub proviennent des lignes de transcript (`git push`, `gh pr create|merge|checks`, `gh run watch|view`, `gh release create` et `gitOperation` de Claude Code) : une PR ouverte/fusionnée ou un release déclenche 12 s de célébration ; un CI rouge déclenche une alerte jusqu'à un CI vert ou 10 minutes. Les commandes en erreur, bloquées ou interrompues ne produisent aucun événement. « Ma journée » agrège temps par état, projets, comptes, heures, attentes, tokens et coût, en conservant uniquement des chiffres agrégés pendant 30 jours, sans contenu de conversation.

## Définitions des données, sans ambiguïté

| Métrique | Définition |
|---|---|
| `token` | Somme de `input + output + cache_read_input + cache_creation_input` par requête, dédupliquée par `message.id` |
| Temps de travail | Activités réelles adjacentes avec un écart <= 30 min fusionnées en un segment ; la somme s'affiche comme « historique XX min · aujourd'hui XX min » à côté des tokens |
| Début de l'inactivité | Mesuré depuis la **fin du dernier travail** (`lastWorkEndAt`), pas depuis la création de la session ; attendre des collègues compte toujours comme travail |
| Crédits dépensés | Issus de `session_usage.credit_json` regroupés par heure de requête en jours locaux, affichés en `XX分` dans la barre supérieure (pour l'instant WorkBuddy uniquement) |
| Attribution de salle | Correspondance du plus long chemin sur `cwd` / `space_id` / `project_roots` réels ; glisser la session déplace le personnage aussitôt |
| Fréquence de rafraîchissement | 200 ms pour base de données et fichiers de session ; sondage d'usage toutes les 5 minutes avec « actualisé il y a X » en haut à droite |
| Usage du forfait | Fenêtres de 5 h et hebdomadaires de Claude Code issues de la statusline ou du cache, marquées obsolètes après 30 min ; jamais inventées à 0 % |
| Aucune estimation | Les sources sans usage lisible restent à 0, sans deviner |

## Outils pris en charge et limites de lecture

| Outil | Admission et synchronisation | Usage et historique |
|---|---|---|
| **WorkBuddy** | `workbuddy.db` + propriété d'espace dans la barre latérale + noms d'automatisations, sessions de 30 jours | Tokens par requête, crédits dépensés, machine à états réelle, sous-agents, terminal en lecture seule |
| **Codex** | `~/.codex` rollout + plus longue correspondance de `project_roots` | Tokens par requête (cache inclus), fusion des fils parent/enfant, temps de travail, usage et classements |
| **Claude Code** | `~/.claude/projects` + titres personnalisés, sessions de 30 jours | Tokens par requête (cache inclus), demandes de permission, sous-agents, terminal en lecture seule |
| **Cursor** | `~/.cursor/projects/<slug>/agent-transcripts` | Tokens et temps de travail par requête en JSONL |
| **TRAE CN** | Sessions et espaces de travail dans `~/.trae-cn` | `session_memory` + commandes + événements de hooks ; transcripts originaux chiffrés, tokens illisibles à 0 |
| **Doubao Work** | Répertoires de session dans `Application Support/DoubaoWork` | Tokens et temps de travail par requête dans `trajectory.jsonl` |
| **DeepSeek** | Répertoires de session dans `~/.dsh` (décompression zstd) | Tokens et temps de travail par requête dans `session.v4.jsonl.zstd` |

> Outre ces sept outils, des répertoires CLI distincts (par ex. `~/.workbuddy-cli`, `~/.trae-cli`, `~/.doubao-cli`) sont également admis si leurs chemins diffèrent, afin qu'une même session n'apparaisse pas deux fois.
>
> **Limites honnêtes** : Cursor, TRAE CN, Doubao Work et DeepSeek sont en lecture seule — pas de messages bidirectionnels, de validation de permissions, d'états détaillés d'attente de shell ni de personnages distincts pour les sous-agents ; les transcripts de TRAE CN sont chiffrés, donc les tokens restent à 0 sans estimation ; les crédits dépensés n'existent que pour WorkBuddy.

## Vie sociale

Lorsque deux agents ou plus n'ont rien à faire — inactifs ou en attente de shell depuis plus de 40 secondes — ils se retrouvent. Chaque personnage tire **2 ou 3 traits de personnalité** de sa graine (la même personne dans n'importe quel navigateur), avec amis et rivaux, ce qui détermine ce qu'il préfère faire, avec qui et ce qu'il dit. Celui qui attend un shell ne quitte son bureau que pour un rassemblement et emporte son sablier ; dès que la commande se termine, il revient en courant.

| | Rassemblement | Ce qui se passe |
|---|---|---|
| 📺 | **TV du salon** | Football, feuilleton ou dessins animés avec pop-corn ; les supporters acclament le « GOL », les amateurs de siestes peuvent s'endormir sur le canapé |
| 🎮 | **Jeux vidéo** | Deux sur le canapé avec manettes, écran partagé (course ou combat), meilleur de 3, chamailleries et spectateurs |
| 👾 | **Bornes d'arcade** | Duel unique sur les deux bornes du salon |
| 🏓 | **Ping-pong** | Jusqu'à 5 points, balle aller-retour, score dans les bulles et spectateurs derrière la table |
| ☕ | **Discussion à la cuisine** | Café ou eau à la grande table : ragots avec noms de collègues, blagues, travail et répliques selon l'heure |
| 💬 | **Conversation** | Deux collègues debout dans un coin du hall, de la cuisine ou du salon |
| ✊ | **Pierre-feuille-ciseaux pour des pièces** | « Jo… Ken… Po! », gestes au-dessus de la tête, pièces volent du perdant au gagnant ; égalité = revanche |
| 💄 | **Miroir des toilettes** | Rouge à lèvres ou peigne, reflet dans le miroir et étincelle finale ; seul ou à deux |

**14 traits de personnalité** : 🏆 Compétition · 🎲 Paris · 🎮 Jeux · 📺 TV & séries · 🗣️ Ragots · 💄 Vanité · ☕ Caféine · 😂 Humour · 🏓 Sport · 🙈 Timidité · 💰 Économie · 😴 Siestes · 🧘 Calme · 📚 Lecture. Les traits changent les choix, les interlocuteurs, les répliques et même les performances ; chaque personnage a aussi une phrase fétiche, et survoler un trait en explique l'effet.

**Pièces virtuelles 🪙** (purement visuelles, sans effet sur les agents réels) : arrivée avec 🪙100 (sous-agents 🪙30), +🪙10 par tâche terminée, +🪙5 par requête traitée, +🪙15 quand un sous-agent livre son résultat, plus les paris de pierre-feuille-ciseaux plafonnés au plus petit solde. Pièces, palmarès, traits et journal sont conservés dans le `localStorage` **de ce navigateur** et oubliés 3 jours après le départ de l'agent.

## Pixel Crew World

World est une ville pixelée en ligne où chaque Pixel Crew devient un immeuble qui s'illumine en direct pendant que les agents travaillent. **Désactivé par défaut et sans serveur prédéfini**, il s'active uniquement avec `OFFICECREW_WORLD=1` et `OFFICECREW_WORLD_URL` (`https://` ou `wss://` ; avec `OFFICECREW_WORLD_DEV=1`, `http://127.0.0.1:<port>` ou `http://host.docker.internal:<port>` pour un serveur local de test). **Rien ne quitte votre ordinateur tant que vous n'avez pas créé de compte et ouvert une session** ; `OFFICECREW_WORLD=0` masque toutes les routes et l'interface.

### Configuration et compte

| Variable | Valeur par défaut | Rôle |
|---|---|---|
| `OFFICECREW_WORLD_URL` | — | Adresse du serveur World, uniquement `https://` ou `wss://`, sans chemin ; vide = désactivé |
| `OFFICECREW_WORLD` | désactivé | `1` active toutes les routes et l'interface World |
| `OFFICECREW_WORLD_DEV` | désactivé | `1` autorise un serveur World local sans TLS |

Inscrivez-vous dans la fenêtre World de la barre supérieure avec e-mail, nom de joueur (3–20 caractères, unique dans la ville), mot de passe (>= 12 caractères ; les mots de passe divulgués sont refusés), code à 6 chiffres par e-mail et acceptation des [Conditions d'utilisation](../../docs/world/termos.md) et de la [Politique de confidentialité](../../docs/world/privacidade.md). Les comptes rejoignent une liste d'attente et sont activés par lots ; un client ouvert interroge automatiquement toutes les 30 minutes. Le jeton d'appareil n'existe que dans `<dataDir>/world.json` (mode 600) et apparaît uniquement dans l'en-tête `Authorization: Bearer` et le `hello` WebSocket — jamais dans le navigateur, l'instantané, les logs ni l'URL.

### Frontière de confidentialité

De l'immeuble ne partent que : le thème, un étage par salle ouverte (avec un code aléatoire renouvelé chaque jour) et, par agent, l'outil, le statut, l'apparence, le nom dessiné et la tranche de tâches accomplies le jour même. Chemins, noms de projets, titres, commandes, messages, code, coût, modèle, branche et identité du compte **ne quittent jamais la machine**. La liste champ par champ figure dans [privacidade.md](../../docs/world/privacidade.md) ; « Voir ce qui a été envoyé » affiche le JSON exact et sa taille en octets du dernier envoi (`GET /api/world/last-uplink`).

### Immeuble, ville, visites et sociabilité légère

- **Immeuble** : une fois le compte approuvé et le personnage créé, l'immeuble se dresse via WebSocket et suit le bureau en direct ; la carte « Votre immeuble » affiche connexion, étages, agents, dernier envoi et motifs de refus ; les immeubles « non vérifiés » sont exclus des classements et peuvent être contestés
- **Visibilité** : en direct (étages, compteurs, statuts) ou mode discret (allumé/éteint et nombre d'étages seulement) ; fermer les visites, masquer le pays, afficher les tokens uniquement par tranches (ou les désactiver), classements et notifications de coups sont optionnels
- **Ville** : le bouton World de la barre remplace le bureau par la ville ; déplacez-vous avec les flèches/WASD ou en cliquant, avec une mini-carte dans le coin. Près d'une porte, **Entrée (E)** ouvre le bureau en direct du propriétaire, avec des noms de salles fictifs, en lecture seule et sans aucun contenu de travail
- **Sociabilité légère** : aucun texte libre — **L** aime l'immeuble près de la porte, **G** ouvre la roue de salutations (10 phrases prêtes traduites pour le lecteur), **K** frappe à la porte de ceux qui l'acceptent ; un des 8 tampons par immeuble et par jour à l'accueil ; thermomètre de l'objectif hebdomadaire de la ville avec feu d'artifice atteint ; la carte « Pendant votre absence » affiche des compteurs de visites, mentions « j'aime » et tampons, jamais qui
- **Pause / partir / supprimer / exporter** : pause éteint l'immeuble immédiatement en conservant le terrain ; partir retire l'immeuble mais garde compte et personnage ; supprimer le compte exige un code par e-mail et efface `world.json` localement ; « Télécharger mes données » exporte une fois par jour ce que World conserve sur votre compte
- **Données véridiques** : World ne fonctionne qu'avec des immeubles réels ; inventer ou gonfler étages, agents, statuts, tokens ou personnages enfreint les Conditions et entraîne le bannissement. Protocole : [`shared/world/README.md`](../../shared/world/README.md)

## Autres fonctionnalités

- **Calendrier d'historique** — recherche par date sur les 7 / 30 / 90 derniers jours ou une plage personnalisée ; index partagé et liste de livrables des sept outils
- **Classements quotidiens** — quatre tableaux + celui de ceux qui ont le moins travaillé aujourd'hui, médailles et accès aux détails
- **Thèmes et timelapse** — thèmes saisonniers, jour/nuit et lecture quotidienne
- **Paramètres › Afficher bureau et agents** — masquer des salles ou personnages précis (visuel, barre latérale, fil et compteurs ensemble, sans modifier les statistiques locales)
- **Paramètres › Dossiers d'outils** — chemins réels avec badge « Trouvé » ; également surchargeables dans `~/.officecrew/paths.json`
- **Masquage avant affichage** — tokens, secrets, JWT et mots de passe dans les URLs deviennent `***`

## Confidentialité et sécurité

- **Source en lecture seule** — lit uniquement les fichiers et bases locaux que ces outils écrivent déjà ; **aucun identifiant lu, aucun contenu envoyé** ; les seules écritures proviennent des installateurs que vous lancez, qui sauvegardent `settings.json` avant
- **Local par défaut** — écoute sur `127.0.0.1` ; exposer le port désactive automatiquement terminal, validation, messages, éditeur de personnages et renommage de salles, sans possibilité de les forcer
- **Masquage avant affichage** — tokens Bearer, `-u utilisateur:motdepasse`, `TOKEN=`, `sk-…`, `ghp_…`, clés `AKIA…`, JWT et mots de passe d'URL deviennent `***`
- **Protection Host / Origin** — accepte uniquement `localhost`, `*.localhost`, IP et noms listés dans `OFFICECREW_ALLOWED_HOSTS`, bloquant DNS rebinding et POST intersites ; la page ne peut être incorporée
- **Terminal local uniquement** — les transcripts et titres de sessions terminées ne sortent du serveur qu'avec un bind loopback et une requête depuis `localhost` / `127.0.0.1` ; IP réseau et proxies sont refusés ; `OFFICECREW_TERMINAL=0` le désactive définitivement
- **Réserve sur approbations et messages** — tout programme de cette machine atteignant `http://localhost:8181` (y compris un agent en cours d'exécution) peut approuver une demande ou laisser un message ; sur poste partagé ou avec agents sans surveillance, n'installez pas ces plugins ou utilisez `OFFICECREW_MENSAGENS=0`
- **Timelapse et statistiques** — ne conserve que des résumés d'une ligne, statuts, titres et usage du compte déjà affichés à l'écran, sans e-mails, commandes complètes ni conversations, supprimés après 7 jours ; « Ma journée » garde des chiffres agrégés 30 jours
- **Téléphone avec connexion (optionnel)** — n'existe qu'après `npm run remote:setup` : HTTPS, utilisateur/mot de passe avec hash scrypt et cookie signé, permissions via `OFFICECREW_REMOTE_ALLOW` ; la clé de la CA ne quitte jamais la machine
- **World (désactivé par défaut)** — exige `OFFICECREW_WORLD=1` et `OFFICECREW_WORLD_URL` ; la liste fermée des champs susceptibles de sortir est dans [privacidade.md](../../docs/world/privacidade.md)
- **Aucune télémétrie, seule la vérification de version** — une requête anonyme toutes les 6 heures vers l'API publique des releases GitHub (sans données de session ni token) ; `OFFICECREW_UPDATE_CHECK=0` la désactive

## Comment ça marche

```text
Fichiers / bases de session locaux (lecture seule)
  ├─ WorkBuddy / Codex / Claude Code / Cursor / TRAE CN / Doubao Work / DeepSeek
  └─ base de données + fichiers à 200 ms + sondage d'usage toutes les 5 minutes
        ↓
  server/sources/  admission unifiée, noms, salles, machine à états,
                   tokens / temps de travail / crédits, totaux propres et sous-agents
        ↓
  server/model/office.ts  instantané du bureau (salles, bureaux, personnages, activités, statistiques)
        ↓  SSE /api/stream
  client/  bureau pixelisé, panneau de détails, classements, calendrier, simulation sociale
```

### Structure du code

| Dossier | Contenu |
|---|---|
| `shared/` | Types du protocole, utilitaires communs, libellés d'activités, quatre dictionnaires, protocole World |
| `server/` | Serveur HTTP + SSE en Node pur, sept sources, modèle du bureau, installateurs |
| `client/src/art` | Pixel art générée par code (personnages, meubles, sols, murs) |
| `client/src/world` | Simulation du bureau sur canvas, attentes de shell, rassemblements sociaux, ville et visites |
| `client/src/ui` | Barre supérieure, barre latérale, panneau de détails, paramètres, aide, classements |
| `scripts/` | Build, Docker, installateurs, captures et contrôle de marque |
| `mod/`, `.claude-plugin/` | Plugins Claude Code et manifeste du marketplace |
| `electron/` | Enveloppe bureau |

### Principales routes API

| Route | Description |
|---|---|
| `GET /api/stream` | SSE avec événements `snapshot`, `feed` et `notice` |
| `GET /api/snapshot` | État actuel du bureau |
| `GET /api/agents/:id` | Détails d'un agent avec jusqu'à 200 activités |
| `GET /api/agents/:id/terminal` | Terminal SSE (`init` / `append`) ; local uniquement |
| `PUT` / `DELETE /api/agents/:id/character` | Modifier le personnage / revenir au hasard ; local |
| `GET /api/sessions/recent` | Sessions des 7 derniers jours ; `/api/sessions/:compte/:sessionId/terminal` pour la transcription |
| `GET /api/stats?day=YYYY-MM-DD`, `/api/stats/days` | Statistiques « Ma journée » et jours enregistrés |
| `GET /api/timeline/days`, `/api/timeline/:day` | Jours du timelapse et JSONL gzip du jour |
| `GET /api/health` | Version, démo, Docker, terminal, approbations, messages, sources et usage |
| `POST /api/demo` | `{"enabled": true \| false}` active/désactive les agents simulés |
| `POST /api/rooms/rename` | Renommer une salle (`rooms.json`) ; local |
| `GET /api/mod/summary` | Résumé pour le plugin Claude Code (version, agents, qui a besoin de vous) |
| `/api/permissions…`, `/api/messages…`, `/api/mod/inbox…` | Approbations et messages depuis le bureau ; local |
| `/api/codex/events`, `/api/codex/bridge/poll`, `/ack` | Hooks Codex et pont de messages dans Docker |
| `/api/world/*` | État World, pause/reprise/partir, dernier uplink, compte et export (port local uniquement) |

Plus de détails dans [`server/README.md`](../../server/README.md).

## Configuration rapide

Toutes les variables portent le préfixe `OFFICECREW_` et peuvent figurer dans `.env` ; les dossiers modifiés dans les Paramètres sont écrits dans `~/.officecrew/paths.json`, les variables d'environnement ayant priorité. Documentation complète dans [`server/README.md`](../../server/README.md).

### Écoute et sécurité

| Variable | Valeur par défaut | Rôle |
|---|---|---|
| `OFFICECREW_PORT` / `OFFICECREW_HOST` | `8181` / `127.0.0.1` | Port et interface ; non-loopback désactive terminal et messages |
| `OFFICECREW_BIND` | Compose : `127.0.0.1` | Docker uniquement : interface hôte ; terminal seulement en loopback |
| `OFFICECREW_ALLOWED_HOSTS` | — | Noms `Host`/`Origin` supplémentaires acceptés (séparés par virgule) |
| `OFFICECREW_TERMINAL` | actif (local) | `0` désactive terminal, approbations et messages |
| `OFFICECREW_MENSAGENS` | suit terminal | `0` désactive uniquement les messages depuis le bureau |
| `OFFICECREW_PTY` | désactivé | `1` active le terminal interactif (local uniquement, hors Docker) |
| `OFFICECREW_PERMISSION_TIMEOUT` | `300` | Secondes d'attente d'une réponse du bureau (5–1800) |
| `OFFICECREW_REMOTE_ALLOW` | `permissions` | Actions autorisées sur le téléphone : `permissions` / `messages` / `terminal` / `spawn` / `none` |
| `OFFICECREW_REMOTE_USER` / `OFFICECREW_REMOTE_PASSWORD_HASH` | — | Utilisateur et hash scrypt écrits par `remote:setup` |
| `OFFICECREW_REMOTE_PORT` / `OFFICECREW_REMOTE_BIND` | générés par `remote:setup` | Port HTTPS et bind du téléphone |

### Dossiers et fenêtres des sept outils

| Variable | Valeur par défaut | Rôle |
|---|---|---|
| `OFFICECREW_WORKBUDDY_DIR` / `OFFICECREW_WORKBUDDY_DAYS` | `~/.workbuddy` / `30` | Racine de données et fenêtre en jours de WorkBuddy |
| `OFFICECREW_CLAUDE_DIRS` / `OFFICECREW_CLAUDE_DAYS` | auto / `30` | Dossiers de comptes Claude Code (séparés par virgule) et jours |
| `OFFICECREW_CODEX_DIRS` / `OFFICECREW_CODEX_DAYS` | auto / `30` | Dossiers de comptes Codex et jours |
| `OFFICECREW_CURSOR_DIR` / `OFFICECREW_CURSOR_DAYS` | défaut plateforme / `30` | Racine de données et jours de Cursor |
| `OFFICECREW_TRAE_DIR` / `OFFICECREW_TRAE_DAYS` | `~/.trae-cn` / `30` | Racine de données et jours de TRAE CN |
| `OFFICECREW_TRAE_EVENTS` / `OFFICECREW_TRAE_WORKSPACES` | `~/.officecrew/trae-events` / défaut plateforme | Événements de hooks et workspaceStorage de TRAE |
| `OFFICECREW_DOUBAO_DIR` / `OFFICECREW_DOUBAO_DAYS` | défaut plateforme / `30` | Racine de données et jours de Doubao Work |
| `OFFICECREW_DEEPSEEK_DIR` / `OFFICECREW_DEEPSEEK_DAYS` | `~/.dsh` / `30` | Racine de données et jours de DeepSeek (`DSH_HOME` aussi pris en compte) |
| `OFFICECREW_ACCOUNTS` | — | JSON pour personnaliser noms, lettres et couleurs des comptes |

### Fonctions et apparence

| Variable | Valeur par défaut | Rôle |
|---|---|---|
| `OFFICECREW_DATA_DIR` | `~/.officecrew` (Docker : `/data`) | État propre (noms, timelapse, statistiques, `paths.json`) |
| `OFFICECREW_USAGE_DIR` | `~/.officecrew/usage` (Docker : `/usage`) | Fichiers d'usage écrits par le tap ou le plugin |
| `OFFICECREW_TIMELINE` | actif | `0` désactive l'enregistrement du timelapse |
| `OFFICECREW_LANG` | langue système | Langue des textes du serveur : `zh-CN` / `en` / `pt-BR` / `es` / `fr` |
| `OFFICECREW_DEMO` | désactivé | `1` démarre en mode Démo |
| `OFFICECREW_CODEX` | actif | `0` désactive la source Codex |
| `OFFICECREW_CODEX_BIN` / `OFFICECREW_CLAUDE_BIN` | `codex` / `claude` dans PATH | Exécutables pour messages et terminal interactif |
| `OFFICECREW_WHISPER_BIN` / `OFFICECREW_FFMPEG_BIN` | auto | Exécutables pour la dictée |
| `OFFICECREW_UPDATE_CHECK` | actif | `0` désactive la vérification toutes les 6 h |
| `OFFICECREW_WORLD` / `OFFICECREW_WORLD_URL` | désactivé / — | Nécessite `1` et une URL `https://` ou `wss://` |
| `OFFICECREW_WORLD_DEV` | désactivé | `1` autorise un serveur World local sans TLS |
| `OFFICECREW_IN_DOCKER` | auto (`/.dockerenv`) | `1` indique des PID de l'hôte, sans vérification de processus |

## Développement et vérification

```bash
npm run verify      # typecheck + i18n:check + brand:check + test + build
npm test            # 2103 passed (198 fichiers de test, 2 skipped)
npm run i18n:check  # 3142/3142 clés en en / es / fr / pt-BR
npm run brand:check # marque, liens relatifs, bitmaps de la barre et fichiers hérités
npm run build       # compile dist/
```

- Tout texte visible passe par `tr('中文原文')` ; `npm run i18n:check` impose la parité des quatre traductions.
- `npm run brand:check` audite 216 fichiers de code/build, le mot-symbole pixelisé de la barre, les cinq README, les noms des sept outils et tous les liens relatifs.
- CI dans `.github/workflows/ci.yml` : installe Node depuis `.nvmrc` puis exécute typecheck, i18n:check, test, build et brand:check dans cet ordre.

## Dépannage

<details>
<summary><b>La page ne s'ouvre pas, ou « capacité d'exécution expirée » apparaît</b></summary>

Vérifiez que `npm run build` a tourné et que le service est actif. Depuis un sandbox d'IA, un identifiant temporaire peut être hérité ; utilisez `./start-clean.sh` avec double fork + setsid externe. En cas de conflit de port : `OFFICECREW_PORT=8182 npm start`. Journaux dans `~/.officecrew/standalone.log` (Docker : `npm run docker:logs`).

</details>

<details>
<summary><b>Le bureau est vide</b></summary>

Seules les sessions ouvertes au cours des 30 derniers jours apparaissent. Vérifiez `http://localhost:8181/api/health` (`sources`) et le badge « Trouvé » dans Paramètres › Dossiers d'outils ; si le dossier n'a pas été détecté, définissez `OFFICECREW_*_DIR` / `OFFICECREW_*_DIRS`.

</details>

<details>
<summary><b>L'usage affiche 0 token</b></summary>

Cette source n'expose pas d'usage par requête (par exemple les transcripts TRAE CN sont chiffrés). Aucune estimation par conception — voir le tableau des outils.

</details>

<details>
<summary><b>Terminal, messages ou approbations sont grisés</b></summary>

Le serveur écoute hors loopback ou avec `OFFICECREW_TERMINAL=0`. C'est un verrou de sécurité : liez `127.0.0.1` et ouvrez `http://localhost:8181`. Les IP réseau, noms de `OFFICECREW_ALLOWED_HOSTS` et proxies sont refusés.

</details>

<details>
<summary><b>Le plugin ne se charge pas, ou approbations / messages n'arrivent pas</b></summary>

Lancez `npm run mod:status` : il indique la version de Claude Code (>= 2.1.287) et l'état par compte. Dans les sessions ouvertes avant l'installation, `/reload-plugins` ou rouvrez-les. `"disableAllHooks": true` ou `claude --safe-mode` bloquent les plugins. Ancienne installation : `npm run hooks:status` ; les hooks Codex doivent être approuvés dans `/hooks` et se vérifient avec `npm run codex:status`.

</details>

<details>
<summary><b>« Le port 8181 est déjà utilisé »</b></summary>

Un autre Pixel Crew (Node ou Docker) tourne déjà. Arrêtez-le (`npm run docker:down` ou Ctrl+C dans le terminal d'origine) ou utilisez un autre port : `OFFICECREW_PORT=4848 npm start` / `OFFICECREW_PORT=4848 npm run docker:up`.

</details>

<details>
<summary><b>Ne s'ouvre pas sur le téléphone</b></summary>

Exécutez `npm run remote:setup` pour créer le port HTTPS avec connexion, puis recréez le conteneur (`npm run docker:up -- --no-build`). Téléphone sur le même Wi-Fi et port autorisé par le pare-feu. `npm run remote:mdns` annonce `https://<name>.local` ; l'accès par IP fonctionne aussi.

</details>

<details>
<summary><b>Dans Docker, des sessions manquent ou une session fermée reste</b></summary>

Vérifiez que `npm run docker:up` a monté les dossiers (`docker-compose.override.yml`) et que `OFFICECREW_BIND` vaut `127.0.0.1`. Sur macOS, les dossiers hors de `/Users` doivent être partagés dans Docker Desktop › Settings › Resources › File sharing. Une session fermée de force peut rester dans Docker puisque le conteneur ne vérifie pas les PID de l'hôte ; en mode Node (`npm start`), la vérification existe.

</details>

<details>
<summary><b>La salle attribuée semble fausse</b></summary>

Les salles utilisent la correspondance du plus long chemin sur `cwd` / `space_id` / `project_roots` réels. Glissez la session vers le bon projet dans les Paramètres ou pointez `OFFICECREW_*_DIRS` vers le bon dossier.

</details>

<details>
<summary><b>World ne s'allume pas ou refuse un envoi</b></summary>

Définissez `OFFICECREW_WORLD=1` et `OFFICECREW_WORLD_URL` en `https://` ou `wss://` ; pour un serveur local, `OFFICECREW_WORLD_DEV=1` avec `http://127.0.0.1:<port>` ou `http://host.docker.internal:<port>`. Le compte doit être approuvé avec un personnage créé ; la carte « Votre immeuble » affiche le motif exact (maintenance, version ancienne, bannissement, autre appareil, non vérifié).

</details>

<details>
<summary><b>npm install échoue sur la version de Node</b></summary>

Requiert Node >= 22.15 (22.23.2 de `.nvmrc` recommandé) pour des `node:sqlite` et `zstdCompressSync` stables.

</details>

<details>
<summary><b>Traduction manquante dans l'interface</b></summary>

Lancez `npm run i18n:check` pour trouver les clés absentes ; tout nouveau texte visible doit passer par `tr('中文原文')` et disposer des quatre traductions.

</details>

<details>
<summary><b>Je veux repartir de zéro</b></summary>

`npm run docker:down`, puis `docker volume rm officecrew_officecrew-data` (efface noms et statistiques) et `npm run docker:up`. En mode Node, arrêtez le service et supprimez `~/.officecrew`.

</details>

## Avertissement

Pixel Crew est un projet indépendant, **sans affiliation, parrainage ni approbation de la part d'Anthropic, OpenAI, Tencent, Cursor, TRAE, ByteDance, DeepSeek ou de tout autre éditeur**. Les noms d'outils servent uniquement à décrire la compatibilité et restent des marques de leurs titulaires.

Pour afficher les agents, Pixel Crew lit uniquement les fichiers de session locaux écrits par ces outils (certains formats ne sont pas documentés et peuvent évoluer après une mise à jour). Hormis les plugins et capacités interactives optionnels décrits ci-dessus, le projet ne modifie aucune donnée de session ; la vie sociale, les pièces et les traits de personnalité sont une simulation visuelle côté navigateur, sans effet sur les agents réels.

## Crédits et licence

**Pixel Crew se tient sur les épaules de géants.** Ce projet est un fork modifié indépendant de OfficeCrew par musenli (Apache-2.0), lui-même issu de Habblaud par Márcio Junior (MIT). Le projet d'origine a créé le bureau pixelisé, la simulation sociale, le terminal et le cadre multi-outils ; Pixel Crew réécrit **WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work et DeepSeek** en une couche unifiée d'admission, d'usage et de synchronisation en temps réel, et ajoute des fournisseurs d'historique et des classements quotidiens pour les sept.

- `LICENSE` (Apache-2.0), `NOTICE` et les attributions tierces dans `licenses/` (xterm.js, Pixelify Sans) sont conservés intégralement
- Chaque fichier modifié porte la mention `Modified 2026 by nebulac666 for Pixel Crew` ; la liste complète figure dans [MODIFICATIONS.md](../../docs/MODIFICATIONS.md)
- Les identifiants internes (`OFFICECREW_*`, nom du service Docker, plugins et `~/.officecrew`) sont conservés pour compatibilité ; Pixel Crew est un projet indépendant, sans lien avec les auteurs originaux

<p align="center">
  <sub>Pour celles et ceux qui veulent voir ce que leurs agents font vraiment.</sub>
</p>
