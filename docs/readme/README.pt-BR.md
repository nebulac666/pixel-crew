<!-- Modified 2026 by nebulac666 for Pixel Crew. Based on OfficeCrew by musenli (Apache-2.0); see NOTICE and docs/MODIFICATIONS.md. -->

<p align="center">
  <img src="../../client/public/assets/brand/logo-mark@4x.png" width="104" alt="Logo do Pixel Crew: um prédio de escritório em pixel art" />
</p>

<h1 align="center">Pixel Crew</h1>

<p align="center">
  <strong>Seus agentes de IA não deveriam se esconder em terminais.</strong><br />
  Reúna <b>WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work e DeepSeek</b> num único escritório pixelado ao vivo-<br />
  veja quem está programando, quem espera por você, quem chamou subagentes e quem descansou hoje.
</p>

<p align="center">
  <a href="../../README.md">简体中文</a> · <a href="README.en.md">English</a> · <b>Português</b> · <a href="README.es.md">Español</a> · <a href="README.fr.md">Français</a>
</p>

<p align="center">
  <img alt="Node.js 22.15+" src="https://img.shields.io/badge/node-%E2%89%A522.15-5fa04e?logo=node.js&logoColor=white" />
  <img alt="Zero dependências de runtime" src="https://img.shields.io/badge/runtime%20deps-0-f08a3c" />
  <img alt="Sete ferramentas unificadas" src="https://img.shields.io/badge/unified-7%20tools-8e44ad" />
  <img alt="Licença Apache-2.0" src="https://img.shields.io/badge/license-Apache--2.0-blue" />
</p>

<p align="center">
  <img src="../screenshots/overview.png" width="860" alt="Visão geral do escritório Pixel Crew: marca PixelCrew na barra superior, lista de salas e agentes à esquerda, salas ligadas a projetos reais com personagens digitando, esperando e descansando" />
</p>

<p align="center">
  <img src="../screenshots/office.gif" width="860" alt="Animação do escritório Pixel Crew: personagens digitando, subagentes com selo SUB trabalhando e balões com chamadas de ferramentas ao vivo" />
</p>

---

## Índice

- [Por que Pixel Crew](#por-que-pixel-crew)
- [Como é o escritório](#como-é-o-escritório)
- [Instalação](#instalação)
- [Integrações opcionais](#integrações-opcionais)
- [O que você vê](#o-que-você-vê)
- [Interagindo pelo escritório](#interagindo-pelo-escritório)
- [Definições de dados, sem enrolação](#definições-de-dados-sem-enrolação)
- [Ferramentas suportadas e limites de leitura](#ferramentas-suportadas-e-limites-de-leitura)
- [Vida social](#vida-social)
- [Pixel Crew World](#pixel-crew-world)
- [Mais recursos](#mais-recursos)
- [Privacidade e segurança](#privacidade-e-segurança)
- [Como funciona](#como-funciona)
- [Configuração rápida](#configuração-rápida)
- [Desenvolvimento e verificação](#desenvolvimento-e-verificação)
- [Solução de problemas](#solução-de-problemas)
- [Aviso legal](#aviso-legal)
- [Créditos e licença](#créditos-e-licença)

## Por que Pixel Crew

Rodar WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work e DeepSeek ao mesmo tempo, delegar tarefas e sair por dez minutos - **quem terminou, quem travou, quem espera uma decisão sua e para onde foram os tokens de ontem** exigia garimpar terminais e bancos de dados.

O Pixel Crew lê apenas os arquivos de sessão locais que essas ferramentas já escrevem e os transforma num **painel espacial ao vivo**: cada projeto real é uma sala, cada sessão é um personagem com nome que digita, levanta a mão e faz pausas. Sem plugins obrigatórios, sem alterar dados de sessão, **vinculado a `127.0.0.1` por padrão**.

## Como é o escritório

<p align="center">
  <img src="../screenshots/overview.png" width="860" alt="Visão geral do escritório Pixel Crew" />
</p>

- **O prédio**: hall com elevadores, cozinha, banheiros e salão; cada projeto com sessão aberta ganha uma sala no corredor. Contadores e uso no topo, salas e agentes à esquerda, feed de atividades embaixo.
- **Detalhes do personagem**: clique para ver atividade atual, tarefas com progresso, subagentes, linha do tempo e estatísticas; o topo agrega o uso por conta e o feed rola chamadas de ferramentas ao vivo.
- **Colaboração à vista**: subagentes são colegas com nome próprio e selo `SUB`. Chegam pelo elevador, trabalham na sala do projeto e, ao terminar, caminham até o agente que os chamou para entregar o resultado (📦) antes de sair.
- **Precisa de você**: quando um agente aguarda permissão ou resposta no terminal, corre até a mesa e levanta a mão, com alerta piscando e notificação na tela (opcionalmente com som e notificação do navegador). Você aprova, responde ou envia a próxima instrução ali mesmo.
- **Esperando shell**: quando o agente termina o turno mas deixa um comando rodando (testes, build, deploy…), fica na mesa com um ampulheta virando sobre a cabeça e um balão com o comando e o tempo decorrido. Come pipoca observando o terminal; após 3 min cruza os braços e gira na cadeira; após 10 min junta teias de aranha; após 25 min dorme. Quando o comando termina, comemora com confete — ou ganha uma nuvem de chuva se falhar.
- **As luzes se apagam**: ao fechar a última sessão do projeto, o último personagem vai ao interruptor, apaga as luzes e sai pelo elevador — a sala é desmontada e vira jardim até um novo projeto chegar. Se o jardim ficar entre duas salas, a sala mais distante se muda para lá, sem buracos no prédio.
- **Dia, noite e celular**: o céu das janelas e a iluminação seguem a hora local; a interface se adapta a telas pequenas com gaveta de salas e detalhes subindo de baixo.
- **Modo Demo**: `OFFICECREW_DEMO=1 npm run dev` mostra projetos, pessoas e contas fictícios sem tocar nas sessões reais.

> As duas imagens acima são capturas próprias do Pixel Crew (com a barra PixelCrew); os detalhes exatos do seu escritório seguem o que estiver na sua máquina.

## Instalação

### Requisitos

- **Node.js >= 22.15** (`node:sqlite` e `zstdCompressSync` embutidos; recomendado 22.23.2 de `.nvmrc`)
- macOS / Linux / Windows, com pelo menos uma das sete ferramentas em uso local
- Zero dependências de runtime (o servidor usa apenas módulos embutidos do Node)

### Início rápido em 60 segundos

```bash
git clone https://github.com/nebulac666/pixel-crew.git
cd pixel-crew
npm install
npm run build
./start-clean.sh
```

Abra **<http://127.0.0.1:8181>**.

### Formas de iniciar

| Método | Comando | Quando usar |
|---|---|---|
| Início em sandbox | `./start-clean.sh` | Limpa `NODE_OPTIONS` e credenciais temporárias de sandbox para o Node acessar o sistema de arquivos real |
| Início normal | `npm start` | Já compilado, sem injeção de sandbox |
| Desenvolvimento | `npm run dev` | Reinicia ao alterar o código |
| Modo Demo | `OFFICECREW_DEMO=1 npm run dev` | Prévia com sessões simuladas quando ainda não há sessões reais |
| Docker | `npm run docker:up` | Monta só os diretórios detectados, somente leitura; `npm run docker:down` para, `npm run docker:logs` mostra logs |
| Desktop (experimental) | `npm run electron:dev` | Invólucro Electron; comandos de empacotamento em `package.json` |

Para manter o serviço **descolado do terminal** dentro de uma ferramenta de IA em sandbox, envolva `start-clean.sh` com double fork + setsid externo; o script em si só limpa o ambiente e dá `exec` no servidor.

### Acesso pelo celular (opcional, com login e HTTPS)

```bash
npm run remote:setup             # gera CA local, certificado, usuário e hash scrypt da senha no .env
npm run remote:mdns              # anuncia https://<name>.local (opcional)
npm run docker:up -- --no-build  # recria o container para publicar a nova porta (Docker)
npm run remote:setup -- --off    # desativa a porta do celular
```

A segunda porta tem HTTPS, usuário e senha, e cookie assinado com HMAC (`HttpOnly`, `SameSite=Strict`, `Secure`). Só o hash scrypt é salvo; a chave da CA fica em `~/.officecrew/remote-tls/ca` e nunca entra no container. O que é permitido nessa porta vem de `OFFICECREW_REMOTE_ALLOW` (padrão `permissions`; também `messages`, `terminal`, `spawn`, `none`). Rotas de plugins, auxiliar do host, editor de personagens e renomear salas nunca funcionam pela porta do celular.

### O que o Docker monta

`npm run docker:up` detecta contas no host e gera `docker-compose.override.yml` (fora do Git), montando **apenas diretórios de sessões e transcripts, somente leitura**: `sessions/` e `projects/` do Claude Code; `sessions/`, `archived_sessions/` e `thread-writer-locks/` do Codex; `~/.officecrew/usage/`. A pasta da conta nunca é montada inteira (contém credenciais e configurações), e `auth.json`, `config.toml`, logs e bancos SQLite do Codex ficam de fora. O container roda como usuário sem privilégios, sistema de arquivos somente leitura, `cap_drop: ALL` e `no-new-privileges`.

### Atualizar e desinstalar

```bash
git pull
npm install
npm run build
# Reinicie o serviço; os dados em ~/.officecrew são preservados
```

Configurações › Sobre verifica novas versões a cada 6 horas (`OFFICECREW_UPDATE_CHECK=0` desativa). Para desinstalar, pare o serviço, execute os comandos `mod:uninstall` / `hooks:uninstall` / `usage:uninstall` / `codex:uninstall` / `remote:setup -- --off` que forem necessários e remova a pasta do projeto. `~/.officecrew` guarda nomes exibidos, timelapse e estatísticas diárias; remova só se quiser apagar tudo isso.

## Integrações opcionais

As sete ferramentas funcionam sem instalar nada. Estes complementos só escrevem arquivos locais:

| Comando | O que faz |
|---|---|
| `npm run mod:install` | Instala o plugin do Pixel Crew para contas Claude Code (uso ao vivo, `/officecrew`, aprovação de permissões, mensagens); `mod:status`, `mod:uninstall` |
| `npm run mod:install -- --sem-permissoes` | Instala uso e mensagens sem responder permissões |
| `npm run mod:install -- --sem-mensagens` | Instala uso e aprovação sem mensagens pelo escritório |
| `npm run usage:install` | No Claude Code anterior a 2.1.287, adiciona um tap na statusline para capturar uso de 5 h e semanal; `usage:status`, `usage:uninstall` |
| `npm run hooks:install` | Em versões antigas, instala o hook `PermissionRequest` para aprovar e responder pelo escritório; `hooks:status`, `hooks:uninstall` |
| `npm run codex:install` | Instala hooks do Codex (sessão, ferramenta, aprovação, fim de turno); `codex:status`, `codex:uninstall`; `npm run codex:bridge` faz a ponte de mensagens no Docker |
| `npm run remote:setup` | Configura uma segunda porta com login e HTTPS para celular; `remote:mdns` anuncia o endereço |

O plugin exige **Claude Code 2.1.287 ou mais recente** (`claude --version`). Sessões já abertas carregam com `/reload-plugins` (ou ao reabrir). Os instaladores antigos fazem backup de `settings.json` antes de editar; `mod:install` remove o tap e o hook antigos para não duplicar captura nem resposta. Os hooks do Codex precisam ser aprovados em `/hooks`; rodam pelo login shell, então o instalador escolhe um Node 22+ (ou use `--node <caminho>`). Todos os instaladores apontam para esta pasta: se movê-la, execute-os novamente.

## O que você vê

- **Uma regra para sete ferramentas** — WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work e DeepSeek compartilham janela de 30 dias, nomes, salas, máquina de estados, sincronização em tempo real e calendário de histórico
- **Estados do personagem** — digitando (executando ferramentas), aguardando aprovação (mão levantada), esperando colegas, ocioso (salão), offline; balões mostram a ferramenta atual e o motivo da espera, subagentes têm selo `SUB`
- **Salas e mesas** — cada `cwd` / espaço real é uma sala; arraste uma sessão para outro projeto e o personagem se move na hora; renomear, excluir e arquivar sincronizam sem deixar fantasmas
- **Tokens auditáveis** — soma por requisição de `input + output + cache_read_input + cache_creation_input` (inclui cache), agrupada por dia local em 30 dias / 7 dias / hoje
- **Totais da sala por projeto real** — o uso da sala cobre **todas as sessões históricas sob esse `cwd`** (incluindo excluídas/arquivadas), não só o personagem sentado ali; detalhes separam "próprio / subagentes"
- **Rankings diários e mural da preguiça** — tokens históricos, tempo histórico, tokens de hoje, tempo de hoje, mais o ranking de quem menos trabalhou hoje, com medalhas e clique para detalhes
- **Temas, dia/noite e timelapse** — temas sazonais, iluminação diurna/noturna, gravação diária de timelapse (`OFFICECREW_TIMELINE=0` desativa); efeitos sonoros opcionais
- **GitHub no escritório** — lê eventos locais dos transcripts e mostra PRs mesclados ou CI falhando como faixas e avisos na mesa; sem API nem token do GitHub
- **Realmente em tempo real** — observação de banco e arquivos a 200 ms + polling de uso a cada 5 minutos; inclusões, exclusões, arquivamentos, renomes e mudanças de projeto sincronizam na hora
- **Sem estimativas, sem invenção** — fontes sem uso legível ficam em 0; interface em Português, English, 简体中文, Español e Français com 3142/3142 chaves verificadas por testes

## Interagindo pelo escritório

Toda capacidade que **age sobre sessões** (terminal, mensagens, aprovação de permissões, editor de personagens, terminal interativo) só é habilitada quando o servidor escuta em `127.0.0.1` e `OFFICECREW_TERMINAL` não está desativado. Expor a porta à rede desliga tudo, sem forma de forçar de volta.

### Estados e detalhes

Clique no personagem para ver chamadas de ferramentas, transcrição, divisão de uso (próprio / subagentes), início, lista de tarefas e seção de vida social. Esperando permissão, levanta a mão com alerta piscando; esperando shell, mostra ampulheta e tempo decorrido.

### Terminal somente leitura

Inspecione transcrições de WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work e DeepSeek. Bearer tokens, `TOKEN=`, `sk-…`, `ghp_…`, chaves `AKIA…`, JWTs e senhas em URLs viram `***` antes de chegar ao navegador, e textos longos são truncados. Só é servido em loopback a partir de `localhost` / `127.0.0.1`; IPs de rede e nomes de `OFFICECREW_ALLOWED_HOSTS` são recusados.

### Aprovar permissões e responder perguntas

Com `mod:install` (ou `hooks:install` antigo), pedidos de permissão e perguntas vão para o escritório com o comando ou diff completo: aprovar, negar ou responder. Em caso de dúvida (servidor fora, erro, timeout), o hook não decide e o terminal decide. Timeout padrão de 300 segundos (`OFFICECREW_PERMISSION_TIMEOUT`). Em computadores compartilhados, instale com `mod:install -- --sem-permissoes`.

### Enviar mensagens

A mensagem entra na sessão como se você tivesse digitado: Codex usa `codex queue`, Claude Code usa o plugin `officecrew-mensagens` ou `hooks:install`. O texto não é salvo e desaparece do servidor ao ser entregue. `OFFICECREW_MENSAGENS=0` desliga só as mensagens. Atenção: qualquer programa desta máquina que acesse `http://localhost:8181` — inclusive um agente executando um comando — pode deixar mensagem numa sessão com o plugin; não instale em máquina compartilhada ou com agentes sem supervisão.

### Terminal interativo (desligado por padrão)

`OFFICECREW_PTY=1` habilita assumir, criar e encerrar sessões Claude Code em qualquer pasta, incluindo `!comando` no shell; `OFFICECREW_CLAUDE_BIN` escolhe o executável. Só local, não dentro do Docker, com as mesmas proteções do terminal. Antes de encerrar um processo externo, o servidor confirma que o PID ainda é aquele Claude Code (mesmo início e executável). Em máquina compartilhada, mantenha desligado.

### Personagens, salas e idiomas

- **Editar personagem**: nome exibido, letra, cor, traços e frase de efeito, salvos em `~/.officecrew/names.json`; "voltar ao aleatório" restaura a identidade
- **Renomear sala**: `POST /api/rooms/rename` salva em `rooms.json` na pasta de dados; vazio restaura o nome da pasta
- **Idioma da interface**: alterne entre Português, English, 简体中文, Español e Français nas Configurações; o texto do servidor segue `OFFICECREW_LANG`
- **Ditado**: a caixa de entrada aceita fala para texto via Whisper / ffmpeg local; use `OFFICECREW_WHISPER_BIN` e `OFFICECREW_FFMPEG_BIN` se necessário

### Temas, sons, timelapse e Demo

As Configurações oferecem temas sazonais, dia/noite, efeitos sonoros e reprodução do timelapse; `OFFICECREW_TIMELINE=0` desliga a gravação e os arquivos são apagados após 7 dias. O modo Demo (`OFFICECREW_DEMO=1`) usa dados fictícios e nunca entra nas estatísticas reais.

### GitHub no escritório e "Meu dia"

Eventos do GitHub vêm de linhas do transcript (`git push`, `gh pr create|merge|checks`, `gh run watch|view`, `gh release create` e `gitOperation` do Claude Code): PR aberto/mesclado e release disparam 12 s de comemoração; CI vermelho dispara alerta até aparecer CI verde ou 10 minutos se passarem. Comandos com erro, bloqueados ou interrompidos não geram evento. "Meu dia" agrega tempo por estado, projetos, contas, horas, esperas, tokens e custo, guardando apenas números agregados por 30 dias, sem conteúdo de conversa.

## Definições de dados, sem enrolação

| Métrica | Definição |
|---|---|
| `token` | Soma de `input + output + cache_read_input + cache_creation_input` por requisição, deduplicada por `message.id` |
| Tempo de trabalho | Atividades reais adjacentes com intervalo <= 30 min se fundem num segmento; a soma aparece como "histórico XX min · hoje XX min" ao lado dos tokens |
| Início da ociosidade | Medido a partir do **fim do último trabalho** (`lastWorkEndAt`), não da criação da sessão; esperar colegas ainda conta como trabalho |
| Créditos gastos | De `session_usage.credit_json` agrupados por horário da requisição em dias locais, exibidos como `XX分` na barra superior (por enquanto só WorkBuddy) |
| Atribuição de sala | Correspondência de maior caminho em `cwd` / `space_id` / `project_roots` reais; arrastar a sessão move o personagem na hora |
| Cadência de atualização | 200 ms para banco/arquivos de sessões; polling de uso a cada 5 minutos com "atualizado há X" no canto superior direito |
| Uso do plano | Janelas de 5 h e semanais do Claude Code vindas da statusline ou cache, marcadas como obsoletas após 30 min; nunca inventadas como 0% |
| Sem estimativas | Fontes sem uso legível permanecem em 0, sem palpite |

## Ferramentas suportadas e limites de leitura

| Ferramenta | Entrada e sincronização | Uso e histórico |
|---|---|---|
| **WorkBuddy** | `workbuddy.db` + posse de espaço na barra lateral + nomes de automação, sessões de 30 dias | Tokens por requisição, créditos gastos, máquina de estados real, subagentes, terminal somente leitura |
| **Codex** | `~/.codex` rollout + maior correspondência de `project_roots` | Tokens por requisição (com cache), fusão de threads pai/filho, tempo de trabalho, uso e rankings |
| **Claude Code** | `~/.claude/projects` + títulos personalizados, sessões de 30 dias | Tokens por requisição (com cache), pedidos de permissão, subagentes, terminal somente leitura |
| **Cursor** | `~/.cursor/projects/<slug>/agent-transcripts` | Tokens e tempo de trabalho por requisição em JSONL |
| **TRAE CN** | Sessões e registros de workspace em `~/.trae-cn` | `session_memory` + comandos + eventos de hooks; transcripts originais criptografados, tokens ilegíveis ficam 0 |
| **Doubao Work** | Diretórios de sessão em `Application Support/DoubaoWork` | Tokens e tempo de trabalho por requisição em `trajectory.jsonl` |
| **DeepSeek** | Diretórios de sessão em `~/.dsh` (descompressão zstd) | Tokens e tempo de trabalho por requisição em `session.v4.jsonl.zstd` |

> Além destas sete, diretórios separados de CLI (como `~/.workbuddy-cli`, `~/.trae-cli`, `~/.doubao-cli`) também entram quando os caminhos diferem, para que a mesma sessão não apareça duas vezes.
>
> **Limites honestos**: Cursor, TRAE CN, Doubao Work e DeepSeek são somente leitura — sem mensagens bidirecionais, aprovação de permissões, estados detalhados de espera de shell ou personagens separados para subagentes; os transcripts do TRAE CN são criptografados, então tokens ficam em 0 sem estimativa; créditos gastos existem só no WorkBuddy.

## Vida social

Quando dois ou mais agentes não têm o que fazer — ociosos ou esperando shell há mais de 40 segundos — eles se reúnem. Cada personagem tira **2 ou 3 traços de personalidade** da sua semente (a mesma pessoa em qualquer navegador), além de amigos e rivais, o que define o que prefere fazer, com quem e o que diz. Quem espera shell só sai da mesa para um encontro e leva o ampulheta; quando o comando termina, volta correndo.

| | Encontro | O que acontece |
|---|---|---|
| 📺 | **TV no salão** | Futebol, novela ou desenho com pipoca; torcedores celebram o "GOL", quem ama cochilos pode dormir no sofá |
| 🎮 | **Videogame** | Dois no sofá com controles, tela dividida (corrida ou luta), melhor de 3, provocações e plateia |
| 👾 | **Fliperama** | Duelo único nas duas máquinas do salão |
| 🏓 | **Ping-pong** | Até 5 pontos, bola indo e vindo, placar nos balões e torcedores atrás da mesa |
| ☕ | **Bate-papo na cozinha** | Café ou água na mesa longa: fofocas com nomes de colegas, piadas, conversa de trabalho e comentários sobre a hora |
| 💬 | **Conversa** | Dois colegas parados num canto do hall, da cozinha ou do salão |
| ✊ | **João-ken-po por moedas** | "Jo… Ken… Po!", gestos sobre a cabeça, moedas voam do perdedor para o vencedor; empate repete |
| 💄 | **Espelho no banheiro** | Batom ou pente, rosto refletido no espelho e brilho no final; sozinho ou em dupla |

**14 traços de personalidade**: 🏆 Competição · 🎲 Apostas · 🎮 Games · 📺 TV & novelas · 🗣️ Fofoca · 💄 Vaidade · ☕ Cafeína · 😂 Piadas · 🏓 Esportes · 🙈 Timidez · 💰 Economia · 😴 Cochilos · 🧘 Calma · 📚 Leitura. Os traços mudam o que cada um escolhe, quem chama, o que fala e até quem joga melhor; cada personagem também tem uma frase de efeito, e passar o mouse no traço mostra seu efeito.

**Moedas virtuais 🪙** (puro espetáculo, sem efeito nos agentes reais): chega com 🪙100 (subagentes 🪙30), +🪙10 por tarefa concluída, +🪙5 por requisição atendida, +🪙15 quando um subagente entrega resultado, mais apostas de joão-ken-po limitadas ao saldo menor. Moedas, placar, traços e extrato ficam no `localStorage` **deste navegador** e são esquecidos 3 dias após a saída do agente.

## Pixel Crew World

World é uma cidade pixelada online onde cada Pixel Crew vira um prédio, aceso ao vivo enquanto os agentes trabalham. **Desligado por padrão e sem servidor predefinido**, ativado só com `OFFICECREW_WORLD=1` e `OFFICECREW_WORLD_URL` (`https://` ou `wss://`; com `OFFICECREW_WORLD_DEV=1`, `http://127.0.0.1:<porta>` ou `http://host.docker.internal:<porta>` para testes locais). **Nada sai do seu computador até você criar conta e entrar**; `OFFICECREW_WORLD=0` oculta todas as rotas e a interface.

### Configuração e conta

| Variável | Padrão | Finalidade |
|---|---|---|
| `OFFICECREW_WORLD_URL` | — | Endereço do servidor World, apenas `https://` ou `wss://`, sem caminho; vazio mantém desligado |
| `OFFICECREW_WORLD` | desligado | `1` habilita todas as rotas e a interface do World |
| `OFFICECREW_WORLD_DEV` | desligado | `1` permite servidor World local sem TLS |

Cadastre-se na janela World da barra superior com e-mail, nome de jogador (3–20 caracteres, único na cidade), senha (>= 12 caracteres; senhas vazadas são recusadas), código de 6 dígitos por e-mail e aceitação dos [Termos de Uso](../../docs/world/termos.md) e da [Política de Privacidade](../../docs/world/privacidade.md). Contas entram em lista de espera e são liberadas em lotes; um cliente aberto consulta automaticamente a cada 30 minutos. O token do dispositivo fica só em `<dataDir>/world.json` (modo 600) e aparece apenas no cabeçalho `Authorization: Bearer` e no `hello` do WebSocket — nunca no navegador, snapshot, logs ou URL.

### Fronteira de privacidade

Do prédio saem apenas: o tema, um andar por sala aberta (com código aleatório que muda todo dia) e, por agente, a ferramenta, o status, a aparência, o nome desenhado e a faixa de tarefas concluídas no dia. Caminhos, nomes de projetos, títulos, comandos, mensagens, código, custo, modelo, branch e identidade da conta **nunca saem**. A lista campo a campo está em [privacidade.md](../../docs/world/privacidade.md); "Ver o que foi enviado" mostra o JSON exato e o tamanho em bytes do último envio (`GET /api/world/last-uplink`).

### Prédio, cidade, visitas e social leve

- **Prédio**: aprovada a conta e criado o personagem, o prédio sobe via WebSocket e acompanha o escritório ao vivo; o cartão "Seu prédio" mostra conexão, andares, agentes, último envio e motivo de recusa; prédios "não verificados" ficam fora dos rankings e podem ser contestados
- **Visibilidade**: ao vivo (andares, contadores, status) ou modo discreto (só aceso/apagado e número de andares); fechar visitas, ocultar país, mostrar tokens só em faixas (ou desligar), rankings e notificações de batidas são opcionais
- **Cidade**: o botão World na barra superior troca o escritório pela cidade; ande com setas/WASD ou clicando, com minimapa no canto. Perto de uma porta, **Enter (E)** entra no escritório ao vivo do dono, com nomes fictícios de salas, somente leitura e sem conteúdo de trabalho
- **Social leve**: sem texto livre — **L** curte o prédio ao lado da porta, **G** abre a roda de saudações (10 frases prontas traduzidas para quem lê), **K** bate à porta de quem aceita; um dos 8 carimbos por prédio por dia na recepção; termômetro da meta semanal da cidade com fogos ao atingir; o cartão "Enquanto você estava fora" mostra contagens de visitas, curtidas e carimbos, nunca quem foi
- **Pausar / sair / excluir / exportar**: pausar apaga o prédio na hora mantendo o terreno; sair remove o prédio mas preserva conta e personagem; excluir conta exige código por e-mail e apaga `world.json` localmente; "Baixar meus dados" exporta uma vez por dia o que o World guarda sobre sua conta
- **Dados verdadeiros**: o World só funciona com prédios reais; inventar ou inflar andares, agentes, status, tokens ou personagens viola os Termos e leva ao banimento. Protocolo em [`shared/world/README.md`](../../shared/world/README.md)

## Mais recursos

- **Calendário de histórico** — consulte por data nos últimos 7 / 30 / 90 dias ou intervalo personalizado; índice compartilhado e lista de entregáveis das sete ferramentas
- **Rankings diários** — quatro placares + o de quem menos trabalhou hoje, medalhas e clique para detalhes
- **Temas e timelapse** — temas sazonais, dia/noite e reprodução diária
- **Configurações › Mostrar escritório e agentes** — oculte salas ou personagens específicos (visual, barra lateral, feed e contagens juntos, sem alterar estatísticas locais)
- **Configurações › Pastas das ferramentas** — caminhos reais com selo "Encontrado"; também sobrescreva em `~/.officecrew/paths.json`
- **Mascaramento antes de exibir** — tokens, segredos, JWTs e senhas em URLs viram `***`

## Privacidade e segurança

- **Fonte somente leitura** — lê apenas arquivos e bancos locais que essas ferramentas já escrevem; **não lê credenciais nem envia conteúdo**; as únicas escritas vêm dos instaladores que você executa, que fazem backup de `settings.json` antes
- **Local por padrão** — escuta em `127.0.0.1`; expor a porta desliga automaticamente terminal, aprovação, mensagens, editor de personagens e renomear salas, sem forma de forçar de volta
- **Mascaramento antes de exibir** — Bearer tokens, `-u usuário:senha`, `TOKEN=`, `sk-…`, `ghp_…`, `AKIA…`, JWTs e senhas em URLs viram `***`
- **Proteção de Host / Origin** — aceita só `localhost`, `*.localhost`, IPs e nomes listados em `OFFICECREW_ALLOWED_HOSTS`, bloqueando DNS rebinding e POSTs de outras origens; a página não pode ser incorporada
- **Terminal só local** — transcrições e títulos de sessões encerradas saem do servidor apenas com bind em loopback e requisição de `localhost` / `127.0.0.1`; IPs de rede e proxies são recusados; `OFFICECREW_TERMINAL=0` desliga definitivamente
- **Ressalva sobre aprovação e mensagens** — qualquer programa desta máquina que acesse `http://localhost:8181` (inclusive um agente em execução) pode aprovar pedidos ou deixar mensagens; em máquina compartilhada ou com agentes sem supervisão, não instale esses plugins ou use `OFFICECREW_MENSAGENS=0`
- **Timelapse e estatísticas** — guarda só resumos de uma linha, status, títulos e uso da conta já visíveis na tela, sem e-mails, comandos completos ou conversas, apagados após 7 dias; "Meu dia" mantém números agregados por 30 dias
- **Celular com login (opcional)** — existe só após `npm run remote:setup`: HTTPS, usuário/senha com hash scrypt e cookie assinado, permissões por `OFFICECREW_REMOTE_ALLOW`; a chave da CA nunca sai da máquina
- **World (desligado por padrão)** — exige `OFFICECREW_WORLD=1` e `OFFICECREW_WORLD_URL`; a lista fechada do que pode sair está em [privacidade.md](../../docs/world/privacidade.md)
- **Sem telemetria, só verificação de versão** — uma requisição anônima a cada 6 horas à API pública de releases do GitHub (sem dados de sessão nem token); `OFFICECREW_UPDATE_CHECK=0` desativa

## Como funciona

```text
Arquivos / bancos de sessão locais (somente leitura)
  ├─ WorkBuddy / Codex / Claude Code / Cursor / TRAE CN / Doubao Work / DeepSeek
  └─ banco + arquivos a 200 ms + polling de uso a cada 5 minutos
        ↓
  server/sources/  entrada unificada, nomes, salas, máquina de estados,
                   tokens / tempo de trabalho / créditos, totais próprios e subagentes
        ↓
  server/model/office.ts  snapshot do escritório (salas, mesas, personagens, atividades, estatísticas)
        ↓  SSE /api/stream
  client/  escritório pixelado, gaveta de detalhes, rankings, calendário, simulação social
```

### Estrutura do código

| Pasta | Conteúdo |
|---|---|
| `shared/` | Tipos do protocolo, funções comuns, textos de atividades, quatro dicionários, protocolo World |
| `server/` | Servidor HTTP + SSE em Node puro, sete fontes, modelo do escritório, instaladores |
| `client/src/art` | Pixel art gerada por código (personagens, móveis, pisos, paredes) |
| `client/src/world` | Simulação do escritório em canvas, esperas de shell, encontros sociais, cidade e visitas |
| `client/src/ui` | Barra superior, barra lateral, gaveta de detalhes, configurações, ajuda, rankings |
| `scripts/` | Build, Docker, instaladores, capturas e verificação de marca |
| `mod/`, `.claude-plugin/` | Plugins do Claude Code e manifesto do marketplace |
| `electron/` | Invólucro desktop |

### Principais rotas da API

| Rota | Descrição |
|---|---|
| `GET /api/stream` | SSE com eventos `snapshot`, `feed` e `notice` |
| `GET /api/snapshot` | Estado atual do escritório |
| `GET /api/agents/:id` | Detalhes do agente com até 200 atividades |
| `GET /api/agents/:id/terminal` | Terminal SSE (`init` / `append`); só local |
| `PUT` / `DELETE /api/agents/:id/character` | Editar personagem / voltar ao aleatório; só local |
| `GET /api/sessions/recent` | Sessões dos últimos 7 dias; `/api/sessions/:conta/:sessionId/terminal` para a transcrição |
| `GET /api/stats?day=YYYY-MM-DD`, `/api/stats/days` | Estatísticas "Meu dia" e dias registrados |
| `GET /api/timeline/days`, `/api/timeline/:day` | Dias do timelapse e JSONL gzip do dia |
| `GET /api/health` | Versão, demo, Docker, terminal, aprovações, mensagens, fontes e uso |
| `POST /api/demo` | `{"enabled": true \| false}` liga/desliga agentes simulados |
| `POST /api/rooms/rename` | Renomear sala (`rooms.json`); só local |
| `GET /api/mod/summary` | Resumo para o plugin do Claude Code (versão, agentes, quem precisa de você) |
| `/api/permissions…`, `/api/messages…`, `/api/mod/inbox…` | Aprovações e mensagens pelo escritório; só local |
| `/api/codex/events`, `/api/codex/bridge/poll`, `/ack` | Hooks do Codex e ponte de mensagens no Docker |
| `/api/world/*` | Status do World, pausar/retomar/sair, último uplink, conta e exportação (só porta local) |

Mais detalhes em [`server/README.md`](../../server/README.md).

## Configuração rápida

Todas as variáveis usam o prefixo `OFFICECREW_` e podem ficar em `.env`; pastas editadas nas Configurações vão para `~/.officecrew/paths.json`, com variáveis de ambiente tendo precedência. Documentação completa em [`server/README.md`](../../server/README.md).

### Escuta e segurança

| Variável | Padrão | Finalidade |
|---|---|---|
| `OFFICECREW_PORT` / `OFFICECREW_HOST` | `8181` / `127.0.0.1` | Porta e interface; não-loopback desliga terminal e mensagens |
| `OFFICECREW_BIND` | Compose: `127.0.0.1` | Só Docker: interface do host; terminal só em loopback |
| `OFFICECREW_ALLOWED_HOSTS` | — | Nomes extras de `Host`/`Origin` aceitos (separados por vírgula) |
| `OFFICECREW_TERMINAL` | ligado (só local) | `0` desliga terminal, aprovações e mensagens |
| `OFFICECREW_MENSAGENS` | segue terminal | `0` desliga só mensagens pelo escritório |
| `OFFICECREW_PTY` | desligado | `1` habilita terminal interativo (só local, não no Docker) |
| `OFFICECREW_PERMISSION_TIMEOUT` | `300` | Segundos que o hook espera pela resposta (5–1800) |
| `OFFICECREW_REMOTE_ALLOW` | `permissions` | Ações permitidas no celular: `permissions` / `messages` / `terminal` / `spawn` / `none` |
| `OFFICECREW_REMOTE_USER` / `OFFICECREW_REMOTE_PASSWORD_HASH` | — | Usuário e hash scrypt da senha escritos por `remote:setup` |
| `OFFICECREW_REMOTE_PORT` / `OFFICECREW_REMOTE_BIND` | gerado por `remote:setup` | Porta HTTPS e bind do celular |

### Pastas e janelas das sete ferramentas

| Variável | Padrão | Finalidade |
|---|---|---|
| `OFFICECREW_WORKBUDDY_DIR` / `OFFICECREW_WORKBUDDY_DAYS` | `~/.workbuddy` / `30` | Raiz de dados e janela de dias do WorkBuddy |
| `OFFICECREW_CLAUDE_DIRS` / `OFFICECREW_CLAUDE_DAYS` | auto / `30` | Pastas de contas Claude Code (separadas por vírgula) e dias |
| `OFFICECREW_CODEX_DIRS` / `OFFICECREW_CODEX_DAYS` | auto / `30` | Pastas de contas Codex e dias |
| `OFFICECREW_CURSOR_DIR` / `OFFICECREW_CURSOR_DAYS` | padrão da plataforma / `30` | Raiz de dados e dias do Cursor |
| `OFFICECREW_TRAE_DIR` / `OFFICECREW_TRAE_DAYS` | `~/.trae-cn` / `30` | Raiz de dados e dias do TRAE CN |
| `OFFICECREW_TRAE_EVENTS` / `OFFICECREW_TRAE_WORKSPACES` | `~/.officecrew/trae-events` / padrão da plataforma | Eventos de hooks e workspaceStorage do TRAE |
| `OFFICECREW_DOUBAO_DIR` / `OFFICECREW_DOUBAO_DAYS` | padrão da plataforma / `30` | Raiz de dados e dias do Doubao Work |
| `OFFICECREW_DEEPSEEK_DIR` / `OFFICECREW_DEEPSEEK_DAYS` | `~/.dsh` / `30` | Raiz de dados e dias do DeepSeek (`DSH_HOME` também vale) |
| `OFFICECREW_ACCOUNTS` | — | JSON para personalizar nomes, letras e cores das contas |

### Recursos e aparência

| Variável | Padrão | Finalidade |
|---|---|---|
| `OFFICECREW_DATA_DIR` | `~/.officecrew` (Docker: `/data`) | Estado próprio (nomes, timelapse, estatísticas, `paths.json`) |
| `OFFICECREW_USAGE_DIR` | `~/.officecrew/usage` (Docker: `/usage`) | Arquivos de uso escritos pelo tap ou plugin |
| `OFFICECREW_TIMELINE` | ligado | `0` desliga gravação do timelapse |
| `OFFICECREW_LANG` | idioma do sistema | Idioma do texto do servidor: `zh-CN` / `en` / `pt-BR` / `es` / `fr` |
| `OFFICECREW_DEMO` | desligado | `1` inicia em modo Demo |
| `OFFICECREW_CODEX` | ligado | `0` desliga a fonte Codex |
| `OFFICECREW_CODEX_BIN` / `OFFICECREW_CLAUDE_BIN` | `codex` / `claude` no PATH | Executáveis para mensagens e terminal interativo |
| `OFFICECREW_WHISPER_BIN` / `OFFICECREW_FFMPEG_BIN` | auto | Executáveis para ditado |
| `OFFICECREW_UPDATE_CHECK` | ligado | `0` desliga checagem de versão a cada 6 h |
| `OFFICECREW_WORLD` / `OFFICECREW_WORLD_URL` | desligado / — | Exige `1` mais URL `https://` ou `wss://` |
| `OFFICECREW_WORLD_DEV` | desligado | `1` permite servidor World local sem TLS |
| `OFFICECREW_IN_DOCKER` | auto (`/.dockerenv`) | `1` indica PIDs do host, sem checagem de processo |

## Desenvolvimento e verificação

```bash
npm run verify      # typecheck + i18n:check + brand:check + test + build
npm test            # 2103 passed (198 arquivos de teste, 2 skipped)
npm run i18n:check  # 3142/3142 chaves em en / es / fr / pt-BR
npm run brand:check # marca, links relativos, bitmaps do topo e arquivos legados
npm run build       # compila dist/
```

- Todo texto visível passa por `tr('中文原文')`; `npm run i18n:check` exige paridade das quatro traduções.
- `npm run brand:check` audita 216 arquivos de código/build, a marca pixelada do topo, os cinco READMEs, os nomes das sete ferramentas e todos os links relativos.
- CI em `.github/workflows/ci.yml`, instala Node por `.nvmrc` e roda typecheck, i18n:check, test, build e brand:check nessa ordem.

## Solução de problemas

<details>
<summary><b>A página não abre, ou aparece "capacidade de execução expirada"</b></summary>

Confirme que `npm run build` rodou e o serviço está ativo. Saindo de sandbox de ferramenta de IA, pode ter herdado credencial temporária; use `./start-clean.sh` com double fork + setsid externo. Em conflito de porta, use `OFFICECREW_PORT=8182 npm start`. Logs em `~/.officecrew/standalone.log` (Docker: `npm run docker:logs`).

</details>

<details>
<summary><b>O escritório está vazio</b></summary>

Só aparecem sessões abertas nos últimos 30 dias. Verifique `http://localhost:8181/api/health` (`sources`) e o selo "Encontrado" em Configurações › Pastas das ferramentas; se a pasta não foi detectada, defina `OFFICECREW_*_DIR` / `OFFICECREW_*_DIRS`.

</details>

<details>
<summary><b>O uso mostra 0 tokens</b></summary>

Essa fonte não expõe uso por requisição (por exemplo, transcripts do TRAE CN são criptografados). Sem estimativa por design — veja a tabela de ferramentas.

</details>

<details>
<summary><b>Terminal, mensagens ou aprovações estão cinzas</b></summary>

O servidor está ligado fora de loopback ou com `OFFICECREW_TERMINAL=0`. É um bloqueio de segurança: vincule `127.0.0.1` e abra `http://localhost:8181`. IPs de rede, nomes de `OFFICECREW_ALLOWED_HOSTS` e proxies são recusados.

</details>

<details>
<summary><b>O plugin não carrega, ou aprovações / mensagens não chegam</b></summary>

Rode `npm run mod:status`: mostra a versão do Claude Code (>= 2.1.287) e o estado por conta. Em sessões abertas antes da instalação, `/reload-plugins` ou reabra. `"disableAllHooks": true` ou `claude --safe-mode` bloqueiam plugins. Instalação antiga: `npm run hooks:status`; hooks do Codex precisam de aprovação em `/hooks` e são checados com `npm run codex:status`.

</details>

<details>
<summary><b>"Porta 8181 já está em uso"</b></summary>

Outro Pixel Crew (Node ou Docker) está rodando. Pare-o (`npm run docker:down` ou Ctrl+C no terminal original) ou use outra porta: `OFFICECREW_PORT=4848 npm start` / `OFFICECREW_PORT=4848 npm run docker:up`.

</details>

<details>
<summary><b>Não abre no celular</b></summary>

Execute `npm run remote:setup` para criar a porta HTTPS com login e recrie o container (`npm run docker:up -- --no-build`). Celular na mesma Wi-Fi e firewall liberando a porta. `npm run remote:mdns` anuncia `https://<name>.local`; acessar pelo IP também funciona.

</details>

<details>
<summary><b>No Docker, sessões faltam ou uma sessão fechada permanece</b></summary>

Confira se `npm run docker:up` montou os diretórios (`docker-compose.override.yml`) e se `OFFICECREW_BIND` é `127.0.0.1`. No macOS, pastas fora de `/Users` precisam ser compartilhadas em Docker Desktop › Settings › Resources › File sharing. Sessão encerrada à força pode ficar no Docker porque o container não verifica PIDs do host; em Node (`npm start`) a verificação existe.

</details>

<details>
<summary><b>A sala atribuída parece errada</b></summary>

Salas usam correspondência de maior caminho em `cwd` / `space_id` / `project_roots` reais. Arraste a sessão para o projeto certo nas Configurações ou aponte `OFFICECREW_*_DIRS` para o diretório correto.

</details>

<details>
<summary><b>O World não acende ou recusa um envio</b></summary>

Defina `OFFICECREW_WORLD=1` e `OFFICECREW_WORLD_URL` em `https://` ou `wss://`; para servidor local, `OFFICECREW_WORLD_DEV=1` com `http://127.0.0.1:<porta>` ou `http://host.docker.internal:<porta>`. A conta precisa estar aprovada com personagem criado; o cartão "Seu prédio" mostra o motivo exato (manutenção, versão antiga, banimento, outro dispositivo, não verificado).

</details>

<details>
<summary><b>npm install falha por versão do Node</b></summary>

Exige Node >= 22.15 (recomendado 22.23.2 de `.nvmrc`) para `node:sqlite` e `zstdCompressSync` estáveis.

</details>

<details>
<summary><b>Tradutação faltando na interface</b></summary>

Rode `npm run i18n:check` para achar chaves ausentes; novos textos visíveis devem usar `tr('中文原文')` e as quatro traduções.

</details>

<details>
<summary><b>Quero recomeçar do zero</b></summary>

`npm run docker:down`, depois `docker volume rm officecrew_officecrew-data` (apaga nomes e estatísticas) e `npm run docker:up`. Em Node, pare o serviço e remova `~/.officecrew`.

</details>

## Aviso legal

Pixel Crew é um projeto independente, **sem vínculo, patrocínio ou endosso de Anthropic, OpenAI, Tencent, Cursor, TRAE, ByteDance, DeepSeek ou qualquer outro fornecedor**. Nomes de ferramentas são usados apenas para descrever compatibilidade e pertencem aos respectivos titulares.

Para mostrar os agentes, o Pixel Crew lê apenas arquivos de sessão locais escritos por essas ferramentas (alguns formatos não são documentados e podem mudar após atualizações). Exceto pelos plugins e capacidades interativas opcionais descritos acima, o projeto não modifica dados de sessão; vida social, moedas e traços de personalidade são uma simulação visual no navegador, sem efeito sobre agentes reais.

## Créditos e licença

**Pixel Crew está sobre os ombros de gigantes.** Este é um fork modificado independente de OfficeCrew, de musenli (Apache-2.0), derivado por sua vez de Habblaud, de Márcio Junior (MIT). O projeto original criou o escritório pixelado, a simulação social, o terminal e a base multi-ferramenta; o Pixel Crew reescreve **WorkBuddy, Codex, Claude Code, Cursor, TRAE CN, Doubao Work e DeepSeek** numa camada unificada de entrada, uso e sincronização em tempo real, e acrescenta provedores de histórico e rankings diários para as sete.

- `LICENSE` (Apache-2.0), `NOTICE` e atribuições de terceiros em `licenses/` (xterm.js, Pixelify Sans) preservados integralmente
- Cada arquivo modificado traz o aviso `Modified 2026 by nebulac666 for Pixel Crew`; a lista completa está em [MODIFICATIONS.md](../../docs/MODIFICATIONS.md)
- Identificadores internos (`OFFICECREW_*`, nome do serviço Docker, plugins e `~/.officecrew`) são mantidos por compatibilidade; Pixel Crew é um projeto independente, sem vínculo com os autores originais

<p align="center">
  <sub>Feito para quem quer ver o que seus agentes realmente estão fazendo.</sub>
</p>
