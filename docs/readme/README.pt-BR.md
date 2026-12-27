<!-- Modified 2026 by nebulac666 for Pixel Crew. Based on OfficeCrew by musenli (Apache-2.0); see NOTICE and docs/MODIFICATIONS.md. -->

<p align="center">
  <img src="../../client/public/assets/brand/logo-mark@4x.png" width="104" alt="Logo do Pixel Crew: um pequeno prédio em pixel art" />
</p>

<h1 align="center">Pixel Crew</h1>

<p align="center">
  <strong>Seus agentes de IA não deveriam se esconder em terminais.</strong><br />
  Reúna <b>WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work e DeepSeek</b> em um único escritório pixelado ao vivo —<br />
  veja quem está programando, quem espera sua decisão, quem chamou subagentes e quem ficou de boa hoje.
</p>

<p align="center">
  <a href="../../README.md">简体中文</a> · <a href="README.en.md">English</a> · <b>Português</b> · <a href="README.es.md">Español</a> · <a href="README.fr.md">Français</a>
</p>

<p align="center">
  <img alt="Node.js 22.15+" src="https://img.shields.io/badge/node-%E2%89%A522.15-5fa04e?logo=node.js&logoColor=white" />
  <img alt="Zero dependências de runtime" src="https://img.shields.io/badge/depend%C3%AAncias%20de%20runtime-0-f08a3c" />
  <img alt="Sete ferramentas unificadas" src="https://img.shields.io/badge/unificado-7%20ferramentas-8e44ad" />
  <img alt="Licença Apache-2.0" src="https://img.shields.io/badge/license-Apache--2.0-blue" />
</p>

<p align="center">
  <img src="../screenshots/overview.png" width="860" alt="Visão geral do escritório Pixel Crew: marca PixelCrew na barra superior, lista de projetos e agentes à esquerda, salas mapeadas para projetos reais com personagens digitando, aguardando e descansando" />
</p>

<p align="center">
  <img src="../screenshots/office.gif" width="860" alt="Animação do escritório Pixel Crew: personagens digitando, subagentes com selo SUB e balões mostrando chamadas de ferramentas em tempo real" />
</p>

---

## Índice

- [Por que Pixel Crew](#por-que-pixel-crew)
- [Instalação](#instalação)
- [Integrações opcionais](#integrações-opcionais)
- [O que você vê](#o-que-você-vê)
- [Interagindo pelo escritório](#interagindo-pelo-escritório)
- [Definições de dados, sem ambiguidade](#definições-de-dados-sem-ambiguidade)
- [Ferramentas suportadas e limites reais](#ferramentas-suportadas-e-limites-reais)
- [Mais recursos](#mais-recursos)
- [Privacidade e segurança](#privacidade-e-segurança)
- [Como funciona](#como-funciona)
- [Configuração rápida](#configuração-rápida)
- [Desenvolvimento e verificação](#desenvolvimento-e-verificação)
- [Solução de problemas](#solução-de-problemas)
- [Créditos e licença](#créditos-e-licença)

## Por que Pixel Crew

Ao mesmo tempo com WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work e DeepSeek, delegando tarefas e saindo da tela por dez minutos — **quem terminou, quem travou, quem espera sua resposta e para onde foram os tokens de ontem** exigia fuçar vários terminais e bancos de dados.

O Pixel Crew lê apenas os arquivos locais de sessão que essas ferramentas já escrevem e os transforma em um **painel ao vivo com noção de espaço**: cada projeto real é uma sala, cada sessão é um personagem com nome que digita, levanta a mão e faz pausas. Sem plugins, sem alterar dados de sessão, **escutando por padrão apenas `127.0.0.1`**.

## Instalação

### Requisitos

- **Node.js >= 22.15** (`node:sqlite` e `zstdCompressSync` embutidos; recomendado 22.23.2 de `.nvmrc`)
- macOS / Linux / Windows, com pelo menos uma das sete ferramentas usada localmente
- Zero dependências de runtime (o servidor usa apenas módulos nativos do Node)

### Comece em 60 segundos

```bash
git clone https://github.com/nebulac666/pixel-crew.git
cd pixel-crew
npm install
npm run build
./start-clean.sh
```

Abra **<http://127.0.0.1:8181>**.

### Formas de iniciar

| Forma | Comando | Quando usar |
|---|---|---|
| Ambiente com sandbox | `./start-clean.sh` | Limpa `NODE_OPTIONS` e credenciais temporárias do sandbox para acesso real aos arquivos |
| Início normal | `npm start` | Já compilado, sem injeção de sandbox |
| Desenvolvimento | `npm run dev` | Reinicia ao alterar o código |
| Modo demonstração | `OFFICECREW_DEMO=1 npm run dev` | Prévia com sessões simuladas quando ainda não há sessões reais |
| Docker | `npm run docker:up` | Monta apenas os diretórios detectados, somente leitura; `npm run docker:down` para, `npm run docker:logs` mostra logs |
| Desktop (experimental) | `npm run electron:dev` | Wrapper Electron; comandos de empacotamento em `package.json` |

Para manter o serviço **desacoplado do terminal** dentro de uma ferramenta de IA com sandbox, envolva `start-clean.sh` com um duplo fork + setsid externo; o script em si apenas limpa o ambiente e faz `exec`.

### Atualizar e desinstalar

```bash
git pull
npm install
npm run build
# Reinicie o serviço; os dados em ~/.officecrew são preservados
```

Configurações > Sobre verifica novas versões a cada 6 horas (`OFFICECREW_UPDATE_CHECK=0` desativa). Para desinstalar, pare o serviço, execute os comandos `mod:uninstall` / `hooks:uninstall` / `usage:uninstall` / `codex:uninstall` que tiver usado e remova o diretório do projeto. `~/.officecrew` guarda nomes, timelapse e estatísticas diárias; remova só se quiser apagar esses dados.

## Integrações opcionais

As sete ferramentas funcionam sem instalar nada. Estes complementos são opcionais e só gravam arquivos locais:

| Comando | Função |
|---|---|
| `npm run mod:install` | Instala o plugin Pixel Crew nas contas Claude Code (lembretes de uso, `/officecrew`, aprovação de permissões e mensagens); `mod:status`, `mod:uninstall` |
| `npm run usage:install` | Conecta o statusline para capturar uso de 5 horas e semanal em tempo real; `usage:status`, `usage:uninstall` |
| `npm run hooks:install` | Instala hooks PermissionRequest e notificações para aprovar/negar pelo escritório; `hooks:status`, `hooks:uninstall` |
| `npm run codex:install` | Instala a integração Codex; `npm run codex:bridge` faz ponte de mensagens no Docker (`codex queue`); `codex:status`, `codex:uninstall` |
| `npm run remote:setup` | Configura uma segunda porta com login e HTTPS para acesso pelo celular na rede local; `npm run remote:mdns` divulga o endereço |

## O que você vê

- **Sete ferramentas, uma mesma regra** — WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work e DeepSeek compartilham janela de 30 dias, nomes, salas, máquina de estados, sincronização ao vivo e calendário de histórico
- **Estados dos personagens** — digitando (executando ferramentas), aguardando aprovação (mão levantada), esperando colegas, ocioso (lounge), offline; balões mostram a ferramenta atual e o motivo da espera, subagentes com selo `SUB`
- **Salas e mesas** — cada `cwd` / espaço real é uma sala; arraste uma sessão para outro projeto e o personagem se move na hora; renomear, apagar e arquivar sincronizam sem personagens fantasma
- **Conta de tokens que fecha** — soma por requisição de `input + output + cache_read_input + cache_creation_input` (incluindo cache), agrupada por dia local em 30 dias / 7 dias / hoje
- **Sala soma o projeto real** — o uso da sala agrega **todas as sessões históricas** do `cwd`, inclusive apagadas ou arquivadas; os detalhes separam "próprio" e "subagentes"
- **Ranking diário e preguiçosos** — tokens históricos, tempo histórico, tokens de hoje, tempo de hoje + "preguiçosos de hoje", com medalhas para os três primeiros e clique direto nos detalhes
- **Temas, dia/noite e timelapse** — temas sazonais, iluminação diurna e noturna, gravação do timelapse do dia (`OFFICECREW_TIMELINE=0` desativa); efeitos sonoros opcionais
- **GitHub no escritório** — lê eventos locais do GitHub e mostra PRs mesclados ou CI falhado em faixas e avisos nas mesas
- **Realmente ao vivo** — DB watch de 200 ms + file watch + consulta de uso a cada 5 minutos; criar / apagar / arquivar / renomear / mover sincroniza na hora
- **Sem estimativas** — fontes sem tokens legíveis ficam em 0; a interface vem em Português, English, 简体中文, Español e Français com 3142/3142 chaves verificadas por testes

## Interagindo pelo escritório

Toda capacidade que **age sobre sessões** (terminal, mensagens, aprovação de permissões, editor de personagem, terminal interativo) só é ativada quando o servidor escuta em `127.0.0.1` e `OFFICECREW_TERMINAL` não está desativado. Expor a porta à rede desliga tudo automaticamente, sem forma de forçar a reativação.

- **Clique em um personagem / sala** — chamadas de ferramentas, conversa, detalhes de uso (próprio / subagentes), hora de início
- **Terminal somente leitura** — veja transcrições de WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work e DeepSeek; segredos nos comandos são redigidos antes de chegar ao navegador
- **Enviar mensagens / aprovar permissões** — apenas em loopback; Codex usa `codex queue`, Claude Code via `npm run mod:install` ou `hooks:install`; `OFFICECREW_MENSAGENS=0` desliga só as mensagens
- **Terminal interativo (desligado por padrão)** — `OFFICECREW_PTY=1` permite assumir, criar e encerrar sessões Claude Code (só local, fora do Docker); `OFFICECREW_CLAUDE_BIN` escolhe o executável
- **Editar personagem** — nome, letra, cor, traços e frase de efeito, salvos em `~/.officecrew/names.json`
- **Ditado** — caixa de entrada aceita fala para texto (requer Whisper / ffmpeg local; configure `OFFICECREW_WHISPER_BIN`, `OFFICECREW_FFMPEG_BIN` se necessário)
- **Idioma da interface** — Português / English / 简体中文 / Español / Français nas Configurações

## Definições de dados, sem ambiguidade

| Métrica | Definição |
|---|---|
| `token` | Soma de `input + output + cache_read_input + cache_creation_input` por requisição, deduplicada por `message.id` |
| Tempo de trabalho | Atividades reais adjacentes com intervalo <= 30 min formam um bloco, somados entre blocos; exibido como "histórico X min · hoje Y min" |
| Início de ocioso | A partir do **fim do último trabalho** (`lastWorkEndAt`), não da criação da sessão; esperar colegas ainda conta como trabalho |
| Consumo de créditos | De `session_usage.credit_json` por horário da requisição em dias locais, exibido na barra superior (por enquanto só WorkBuddy) |
| Dono da sala | Correspondência de maior caminho em `cwd` / `space_id` / `project_roots`; arrastar a sessão move o personagem na hora |
| Cadência | 200 ms DB watch / file watch para sessões; uso a cada 5 minutos com "atualizado há" no canto superior direito |
| Uso do plano | Janelas de 5 horas e semanais do Claude Code via statusline ou cache, marcadas como obsoletas após 30 min; nunca inventadas como 0% |
| Desconhecido é 0 | Fontes sem tokens legíveis ficam em 0 — nunca estimados |

## Ferramentas suportadas e limites reais

| Ferramenta | Entrada e sincronização | Uso e histórico |
|---|---|---|
| **WorkBuddy** | `workbuddy.db` + dono de sala pelo espaço + nomes de automação, sessões de 30 dias | Tokens por requisição, créditos, máquina de estados real, subagentes, terminal somente leitura |
| **Codex** | rollouts `~/.codex` + maior correspondência em `project_roots` | Tokens por requisição (inclui cache), junção pai/filho, tempo de trabalho, uso e rankings |
| **Claude Code** | `~/.claude/projects` + títulos personalizados, sessões de 30 dias | Tokens por requisição (inclui cache), pedidos de permissão, subagentes, terminal somente leitura |
| **Cursor** | `~/.cursor/projects/<slug>/agent-transcripts` | Tokens e tempo de trabalho por requisição via JSONL |
| **TRAE CN** | sessões e registros de workspace em `~/.trae-cn` | `session_memory` + command-execution + hooks; transcrições criptografadas ficam em 0, sem estimativa |
| **Doubao Work** | diretórios de sessão em `Application Support/DoubaoWork` | `trajectory.jsonl`: tokens e tempo de trabalho por requisição |
| **DeepSeek** | diretórios de sessão em `~/.dsh` (descompressão zstd) | `session.v4.jsonl.zstd`: tokens e tempo de trabalho por requisição |

> Diretórios CLI independentes fora dessas sete ferramentas (como `~/.workbuddy-cli`, `~/.trae-cli`, `~/.doubao-cli`) também são incluídos quando distintos, evitando sessões duplicadas.
>
> **Limites honestos**: Cursor, TRAE CN, Doubao Work e DeepSeek são somente leitura — sem mensagens bidirecionais, aprovação de permissões, estados finos de waiting-shell nem personagens próprios para subagentes; as transcrições do TRAE CN são criptografadas e os tokens ficam em 0; consumo de créditos existe apenas para WorkBuddy.

## Mais recursos

- **Calendário de histórico** — consulta por data dos últimos 7 / 30 / 90 dias ou intervalo personalizado; índice e entregáveis compartilhados entre as sete ferramentas
- **Ranking diário** — quatro listas + preguiçosos de hoje, medalhas para o top 3, clique direto nos detalhes
- **Temas e replay** — temas sazonais, dia/noite e reprodução do timelapse do dia
- **Configurações > Mostrar escritório e agentes** — oculte salas ou personagens específicos (visual, barra lateral, feed e contagens juntos, sem alterar estatísticas locais)
- **Configurações > Pastas das ferramentas** — caminhos reais com selo "Encontrado"; também sobrescreva em `~/.officecrew/paths.json`
- **Redação antes de exibir** — tokens, chaves, JWTs e senhas de URL em comandos viram `***`

## Privacidade e segurança

- **Somente fatos locais** — lê apenas arquivos de sessão e bancos locais; **sem ler credenciais, sem enviar nada**
- **Preso ao localhost por padrão** — expor a porta desativa automaticamente terminal, aprovações e mensagens
- **Redação antes de exibir** — tokens, chaves, JWTs e senhas de URL viram `***` antes de chegar ao navegador
- **Validação de Host / Origin** — aceita apenas `localhost`, `*.localhost`, IPs e nomes listados explicitamente em `OFFICECREW_ALLOWED_HOSTS`
- **Acesso remoto opcional** — uma segunda porta com login e HTTPS existe somente após executar `npm run remote:setup`; escopo controlado por `OFFICECREW_REMOTE_ALLOW`
- **World desligado por padrão** — sem `OFFICECREW_WORLD=1` e `OFFICECREW_WORLD_URL`, nenhum byte sai da máquina; a lista exata do que pode sair está em `docs/world/privacidade.md`

## Como funciona

```text
Arquivos / bancos locais de sessão (somente leitura)
  ├─ WorkBuddy / Codex / Claude Code / Cursor / TRAE CN / Doubao Work / DeepSeek
  └─ DB watch 200 ms + file watch + consulta de uso a cada 5 minutos
        ↓
  server/sources/  entrada, nomes, salas, máquina de estados,
                   tokens / tempo / créditos, próprio vs subagentes
        ↓
  server/model/office.ts  snapshot do escritório (salas, mesas, personagens, atividades, estatísticas)
        ↓  SSE /api/stream
  client/  escritório pixelado, detalhes, rankings diários, calendário de histórico
```

- `server/` usa apenas módulos nativos do Node (zero dependências de runtime); `client/` é o frontend; `shared/` tem código comum e dicionários.
- Caminhos de sessão são gerenciados por `OFFICECREW_*_DIR` e pelas Configurações; `~/.officecrew` guarda só nomes, timelapse, estatísticas e sobrescritas de pastas.
- Todo texto visível passa por `tr('中文原文')`; `npm run i18n:check` garante paridade das quatro traduções.

## Configuração rápida

Todas as variáveis usam o prefixo `OFFICECREW_` e podem ficar em `.env`; pastas editadas nas Configurações são gravadas em `~/.officecrew/paths.json`, e variáveis de ambiente prevalecem. Documentação completa do servidor em `server/README.md`.

### Escuta e segurança

| Variável | Padrão | Função |
|---|---|---|
| `OFFICECREW_PORT` / `OFFICECREW_HOST` | `8181` / `127.0.0.1` | Porta e endereço; fora de loopback desliga terminal e mensagens |
| `OFFICECREW_BIND` | Compose: `127.0.0.1` | Só Docker: interface do host para a porta publicada; terminal só em loopback |
| `OFFICECREW_ALLOWED_HOSTS` | — | Nomes extras aceitos em `Host`/`Origin` (separados por vírgula) |
| `OFFICECREW_TERMINAL` | ligado (só local) | `0` desliga terminal, aprovações e mensagens (não pode ser ligado se exposto) |
| `OFFICECREW_MENSAGENS` | segue terminal | `0` desliga só mensagens pelo escritório |
| `OFFICECREW_PTY` | desligado | `1` liga terminal interativo (só local, fora do Docker) |
| `OFFICECREW_PERMISSION_TIMEOUT` | `300` | Segundos que o hook aguarda por resposta do escritório (5–1800) |
| `OFFICECREW_REMOTE_ALLOW` | `permissions` | Ações permitidas no celular: `permissions` / `messages` / `terminal` / `spawn` / `none` |

### Pastas e janelas das ferramentas

| Variável | Padrão | Função |
|---|---|---|
| `OFFICECREW_WORKBUDDY_DIR` / `OFFICECREW_WORKBUDDY_DAYS` | `~/.workbuddy` / `30` | Raiz de dados e janela de dias do WorkBuddy |
| `OFFICECREW_CLAUDE_DIRS` / `OFFICECREW_CLAUDE_DAYS` | automático / `30` | Diretórios de conta (separados por vírgula) e dias do Claude Code |
| `OFFICECREW_CODEX_DIRS` / `OFFICECREW_CODEX_DAYS` | automático / `30` | Diretórios e dias do Codex |
| `OFFICECREW_CURSOR_DIR` / `OFFICECREW_CURSOR_DAYS` | conforme plataforma / `30` | Raiz e dias do Cursor |
| `OFFICECREW_TRAE_DIR` / `OFFICECREW_TRAE_DAYS` | `~/.trae-cn` / `30` | Raiz e dias do TRAE CN |
| `OFFICECREW_TRAE_EVENTS` / `OFFICECREW_TRAE_WORKSPACES` | `~/.officecrew/trae-events` / automático | Eventos de hook e workspaceStorage do TRAE |
| `OFFICECREW_DOUBAO_DIR` / `OFFICECREW_DOUBAO_DAYS` | conforme plataforma / `30` | Raiz e dias do Doubao Work |
| `OFFICECREW_DEEPSEEK_DIR` / `OFFICECREW_DEEPSEEK_DAYS` | `~/.dsh` / `30` | Raiz e dias do DeepSeek (também aceita `DSH_HOME`) |
| `OFFICECREW_ACCOUNTS` | — | JSON para personalizar nomes, letras e cores de contas |

### Recursos e aparência

| Variável | Padrão | Função |
|---|---|---|
| `OFFICECREW_DATA_DIR` | `~/.officecrew` (Docker: `/data`) | Dados próprios (nomes, timelapse, estatísticas, `paths.json`) |
| `OFFICECREW_USAGE_DIR` | `~/.officecrew/usage` (Docker: `/usage`) | Pasta de uso escrita pelo statusline ou mod |
| `OFFICECREW_TIMELINE` | ligado | `0` desliga gravação do timelapse |
| `OFFICECREW_LANG` | segue o sistema | Idioma do servidor: `zh-CN` / `en` / `pt-BR` / `es` / `fr` |
| `OFFICECREW_DEMO` | desligado | `1` inicia em modo demonstração |
| `OFFICECREW_CODEX` | ligado | `0` desliga a fonte Codex |
| `OFFICECREW_CODEX_BIN` / `OFFICECREW_CLAUDE_BIN` | `codex` / `claude` no PATH | Executáveis para mensagens e terminal interativo |
| `OFFICECREW_UPDATE_CHECK` | ligado | `0` desliga checagem de versão a cada 6 h |
| `OFFICECREW_WORLD` / `OFFICECREW_WORLD_URL` | desligado / — | Requer `1` e URL `https://` ou `wss://` para ligar o World |
| `OFFICECREW_IN_DOCKER` | automático (`/.dockerenv`) | `1` indica PIDs do host, sem verificação de PID |

## Desenvolvimento e verificação

```bash
npm run verify      # typecheck + i18n:check + brand:check + test + build
npm test            # 2103 aprovados (198 arquivos, 2 ignorados)
npm run i18n:check  # 3142/3142 chaves em en / es / fr / pt-BR
npm run brand:check # marca, links relativos, logotipo pixelado e arquivos legados
npm run build       # compila dist/
```

- Estrutura: `client/` frontend, `server/` servidor, `shared/` código comum e dicionários, `scripts/` build/instalação/gate, `mod/` plugins Claude Code, `electron/` wrapper desktop, `docs/` documentação.
- Todo texto visível passa por `tr('中文原文')`; `npm run brand:check` impede regressões de marca (logotipo pixelado da barra, READMEs em cinco idiomas, nomes das sete ferramentas e links locais).
- CI em `.github/workflows/ci.yml` instala Node conforme `.nvmrc` e roda typecheck, i18n:check, test, build e brand:check em sequência.

## Solução de problemas

| Sintoma | Causa e solução |
|---|---|
| Página não abre | Confirme `npm run build` e serviço ativo; verifique conflito de porta com `OFFICECREW_PORT=8182 npm start` ou veja `~/.officecrew/standalone.log` |
| "execution capability expired" ao iniciar | Credencial temporária herdada de ferramenta IA com sandbox; use `./start-clean.sh` com duplo fork + setsid externo |
| Personagens de uma ferramenta não aparecem | Nenhuma sessão nos últimos 30 dias ou diretório não detectado; veja o selo "Encontrado" em Configurações > Pastas das ferramentas ou defina `OFFICECREW_*_DIR` |
| Terminal, mensagens ou aprovações acinzentados | Servidor fora de loopback (`OFFICECREW_HOST`/`OFFICECREW_BIND`) ou `OFFICECREW_TERMINAL=0`; tranca de segurança — volte para `127.0.0.1` |
| Tokens mostram 0 | A fonte não expõe uso por requisição (ex.: TRAE CN criptografado); sem estimativa por definição — veja a tabela acima |
| Sala atribuída errado | Salas usam maior caminho em `cwd` / `space_id` / `project_roots`; arraste a sessão para o projeto correto nas Configurações |
| Docker não vê sessões | Verifique se `npm run docker:up` montou os diretórios e se `OFFICECREW_BIND` é `127.0.0.1` |
| `npm install` falha por versão do Node | Requer Node >= 22.15 (recomendado 22.23.2 de `.nvmrc`) para `node:sqlite` e `zstdCompressSync` |
| Falta tradução na interface | Rode `npm run i18n:check` para achar chaves ausentes; novos textos devem usar `tr('中文原文')` e quatro traduções |

## Créditos e licença

**Pixel Crew está sobre os ombros de gigantes.** Este é um fork independente modificado de OfficeCrew, de musenli (Apache-2.0), derivado por sua vez de Habblaud, de Márcio Junior (MIT). O projeto original criou o escritório pixelado, a simulação social, o terminal e a estrutura multifermenta; o Pixel Crew reescreve **WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work e DeepSeek** em uma camada unificada de entrada, uso e sincronização ao vivo, além de history providers e rankings diários para as sete.

- `LICENSE` (Apache-2.0), `NOTICE` e licenças de terceiros em `licenses/` (xterm.js, Pixelify Sans) são preservados integralmente
- Todo arquivo modificado traz o aviso `Modified 2026 by nebulac666 for Pixel Crew`; a lista completa está em [MODIFICATIONS.md](../MODIFICATIONS.md)
- Identificadores internos (`OFFICECREW_*`, nome do serviço Docker, plugins e diretório `~/.officecrew`) são mantidos para compatibilidade; Pixel Crew é um projeto independente, sem vínculo com os autores originais

<p align="center">
  <sub>Built for people who want to see what their agents are actually doing.</sub>
</p>
