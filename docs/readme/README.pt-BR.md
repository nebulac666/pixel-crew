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

## Por que Pixel Crew

Ao mesmo tempo com WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work e DeepSeek, delegando tarefas e saindo da tela por dez minutos — **quem terminou, quem travou, quem espera sua resposta e para onde foram os tokens de ontem** exigia fuçar vários terminais e bancos de dados.

O Pixel Crew lê apenas os arquivos locais de sessão que essas ferramentas já escrevem e os transforma em um **painel ao vivo com noção de espaço**: cada projeto real é uma sala, cada sessão é um personagem com nome que digita, levanta a mão e faz pausas. Sem plugins, sem alterar dados de sessão, **escutando por padrão apenas `127.0.0.1`**.

## Comece em 60 segundos

**Requisitos**: Node.js ≥ 22.15 (`node:sqlite` embutido), macOS / Linux / Windows e pelo menos uma das ferramentas acima usada localmente.

```bash
git clone https://github.com/nebulac666/pixel-crew.git
cd pixel-crew
npm install
npm run build
./start-clean.sh
```

Abra **<http://127.0.0.1:8181>**.

- `./start-clean.sh` limpa as variáveis temporárias injetadas pelo sandbox, ideal para iniciar dentro de ferramentas de IA com sandbox; para rodar o serviço desacoplado do terminal, inicie-o com duplo fork + setsid. `npm start` também funciona.
- Docker: `npm run docker:up` (monta somente os diretórios detectados, somente leitura).
- Sem sessões reais ainda? `OFFICECREW_DEMO=1 npm run dev` mostra dados simulados.

## O que você vê

- **Sete ferramentas, uma mesma regra** — WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work e DeepSeek compartilham janela de 30 dias, nomes, salas, máquina de estados, sincronização ao vivo e calendário de histórico
- **Conta de tokens que fecha** — soma por requisição de `input + output + cache_read_input + cache_creation_input` (incluindo cache), agrupada por dia local em 30 dias / 7 dias / hoje
- **Sala soma o projeto real** — o uso da sala agrega **todas as sessões históricas** do `cwd`, inclusive apagadas ou arquivadas; os detalhes separam "próprio" e "subagentes"
- **Ranking diário e preguiçosos** — quatro rankings (tokens históricos, tempo histórico, tokens de hoje, tempo de hoje) + "preguiçosos de hoje", com medalhas para os três primeiros
- **Realmente ao vivo** — DB watch de 200 ms + file watch + atualização de uso a cada 5 minutos; criar / apagar / arquivar / renomear / mover sincroniza na hora, sem personagens fantasma
- **Sem estimativas** — fontes sem tokens legíveis ficam em 0; a interface vem em Português, English, 简体中文, Español e Français com 3142/3142 chaves verificadas por testes

## Definições de dados, sem ambiguidade

| Métrica | Definição |
|---|---|
| `token` | Por requisição: `input + output + cache_read_input + cache_creation_input`, deduplicado por `message.id` |
| Tempo de trabalho | Atividades reais adjacentes ≤ 30 min formam um bloco, somados entre blocos; exibido junto com tokens como "histórico Xm · hoje Ym" |
| Início de ocioso | A partir do **fim do último trabalho** (`lastWorkEndAt`), não da criação da sessão; esperar colegas ainda conta como trabalho |
| Consumo de créditos | De `session_usage.credit_json` por horário da requisição em dias locais, exibido na barra superior |
| Dono da sala | Correspondência de maior caminho em `cwd` / `space_id` / `project_roots`; mover a sessão move o personagem na hora |
| Cadência | 200 ms DB watch / file watch para sessões; uso a cada 5 minutos com "atualizado há" no canto superior direito |
| Desconhecido é 0 | Fontes sem tokens legíveis ficam em 0 — nunca estimados |

## Ferramentas suportadas e limites reais

| Ferramenta | Entrada e sincronização | Uso e histórico |
|---|---|---|
| **WorkBuddy** | `workbuddy.db` + salas de espaço + nomes de automação, sessões de 30 dias | Tokens por requisição, créditos, máquina de estados real, subagentes, terminal somente leitura |
| **Codex** | rollouts `~/.codex` + maior correspondência em `project_roots` | Tokens por requisição (inclui cache), atribuição pai/filho, tempo de trabalho, ranking |
| **Claude Code** | `~/.claude/projects` + títulos personalizados, sessões de 30 dias | Tokens por requisição (inclui cache), pedidos de permissão, subagentes, terminal somente leitura |
| **Cursor** | `~/.cursor/projects/<slug>/agent-transcripts` | Tokens e tempo de trabalho por requisição via JSONL |
| **TRAE CN** | sessões e registros de workspace em `~/.trae-cn` | `session_memory` + command-execution + hooks; transcrições criptografadas ficam em 0, sem estimativa |
| **Doubao Work** | diretórios de sessão em `Application Support/DoubaoWork` | `trajectory.jsonl`: tokens e tempo de trabalho por requisição |
| **DeepSeek** | diretórios de sessão em `~/.dsh` (zstd) | `session.v4.jsonl.zstd`: tokens e tempo de trabalho por requisição |

> Diretórios CLI independentes fora dessas sete ferramentas (como `~/.workbuddy-cli`, `~/.trae-cli`, `~/.doubao-cli`) também são incluídos quando distintos, evitando sessões duplicadas.
>
> **Limites honestos**: Cursor, TRAE CN, Doubao Work e DeepSeek são somente leitura — sem mensagens bidirecionais, aprovação de permissões, estados finos de waiting-shell ou personagens próprios para subagentes; as transcrições do TRAE CN são criptografadas e os tokens ficam em 0; consumo de créditos existe apenas para WorkBuddy.

## Mais recursos

- **Clique em um personagem / sala**: chamadas de ferramentas, conversa, detalhes de uso (próprio / subagentes), hora de início
- **Ranking diário**: quatro listas + preguiçosos de hoje, medalhas para o top 3, clique direto nos detalhes
- **Enviar mensagens / aprovar permissões**: apenas em loopback; Codex usa `codex queue`, Claude Code via `npm run mod:install`
- **Temas e replay**: temas sazonais, dia/noite e timelapse do dia
- **Idioma da interface**: Português / English / 简体中文 / Español / Français nas Configurações

## Privacidade e segurança

- **Somente fatos locais**: arquivos de sessão e bancos locais; sem ler credenciais, sem upload
- **Preso ao localhost por padrão**: expor a porta desativa automaticamente terminal, aprovações e mensagens
- **Redação antes de renderizar**: tokens, chaves, JWTs e senhas em URLs viram `***` antes de chegar ao navegador
- **World desligado por padrão**: nenhum byte sai sem `OFFICECREW_WORLD=1` e `OFFICECREW_WORLD_URL`

## Configuração rápida

Todas as variáveis usam o prefixo `OFFICECREW_` e podem ficar em `.env`:

| Variável | Padrão | Função |
|---|---|---|
| `OFFICECREW_PORT` / `OFFICECREW_HOST` | `8181` / `127.0.0.1` | Porta e endereço |
| `OFFICECREW_DATA_DIR` | `~/.officecrew` | Dados próprios (nomes, replay, estatísticas diárias) |
| `OFFICECREW_WORKBUDDY_DAYS` / `*_DAYS` | `30` | Janela de histórico por ferramenta |
| `OFFICECREW_CLAUDE_DIRS` / `OFFICECREW_CODEX_DIRS` | automático | Diretórios de conta separados por vírgula |
| `OFFICECREW_WORKBUDDY_DIR` | `~/.workbuddy` | Raiz de dados do WorkBuddy |
| `OFFICECREW_TRAE_DIR` | conforme plataforma | Raiz de dados do TRAE CN |
| `OFFICECREW_DOUBAO_DIR` | conforme plataforma | Raiz de dados do Doubao Work |
| `OFFICECREW_DEEPSEEK_DIR` | conforme plataforma | Raiz de dados do DeepSeek |
| `OFFICECREW_CURSOR_DIR` | conforme plataforma | Raiz de dados do Cursor |
| `OFFICECREW_LANG` | segue o sistema | `zh-CN` / `en` / `pt-BR` / `es` / `fr` |
| `OFFICECREW_TERMINAL` | `1` (só localhost) | `0` desliga terminal e mensagens |
| `OFFICECREW_WORLD` | `0` | `1` liga o World (requer `OFFICECREW_WORLD_URL`) |

Opções históricas estão arquivadas no [repositório original do OfficeCrew](https://github.com/musenli-agent/officecrew).

## Desenvolvimento e verificação

```bash
npm run verify     # typecheck + i18n:check + brand:check + test + build
npm test           # 2103 aprovados, 198 arquivos, 0 falhas
npm run i18n:check # 3142/3142 chaves em en / es / fr / pt-BR
npm run build      # compila dist/
```

Servidor `server/` (módulos nativos do Node, zero dependências de runtime), cliente `client/`, protocolo `shared/`. `npm run brand:check` impede regressões de marca, incluindo o logotipo pixelado da barra superior e os recursos de imagem.

## Créditos e licença

**Pixel Crew está sobre os ombros de gigantes.** Este é um fork independente modificado de [OfficeCrew](https://github.com/musenli-agent/officecrew), de musenli (Apache-2.0), derivado por sua vez de [Habblaud](https://github.com/marmottajr/habblaud), de Márcio Junior (MIT). O projeto original criou o escritório pixelado, a simulação social, o terminal e a estrutura multifermenta; o Pixel Crew reescreve **WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work e DeepSeek** em uma camada unificada de entrada, uso e sincronização ao vivo, além de history providers e rankings diários para as sete.

- `LICENSE` (Apache-2.0), `NOTICE` e licenças de terceiros em `licenses/` (xterm.js, Pixelify Sans) são preservados integralmente
- Todo arquivo modificado traz o aviso `Modified 2026 by nebulac666 for Pixel Crew`; a lista completa está em [MODIFICATIONS.md](../MODIFICATIONS.md)
- Identificadores internos (`officecrew`, `OFFICECREW_*`, nome do serviço Docker) são mantidos para compatibilidade; Pixel Crew é um projeto independente, sem vínculo com os autores originais

<p align="center">
  <sub>Built for people who want to see what their agents are actually doing.</sub>
</p>
