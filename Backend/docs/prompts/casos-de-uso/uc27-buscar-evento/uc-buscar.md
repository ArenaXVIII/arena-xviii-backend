# Prompt — Buscar Evento por Identificador (ARENA XVIII)

> **Antes de usar este prompt**, leia o documento de apoio [`uc-buscar-por-que-este-metodo.md`](./uc-buscar-por-que-este-metodo.md) (módulo 0 do curso) e traga a **descrição prévia** que ele pede: ator, caso normal, duas regras, uma falha e a frase "como eu mostraria" para cada uma.
> **Origem:** adaptação, para o ARENA XVIII, do prompt de busca do curso, cuja execução de referência foi o "UC14 — Buscar Produto" do projeto CeliLac. Aqui a entidade é **Evento** (`Event`). No curso, este prompt ficava numa pasta `uc-14`; no ARENA XVIII, **UC14 é "Controlar Mensalidades"**, por isso este prompt fica na pasta `uc27-buscar-evento`, no padrão `uc<NN>-<operacao>-<entidade>` do projeto.
> **Execução anterior que serve de padrão:** UC26 — Listar Eventos, feita com [`../uc26-listar-eventos/uc-listar.md`](../uc26-listar-eventos/uc-listar.md). Resumo: [`../uc26-listar-eventos/uc-listar-resumo-da-execucao-uc26.md`](../uc26-listar-eventos/uc-listar-resumo-da-execucao-uc26.md). Artefatos: [`docs/planejamento/uc26-listar-eventos/`](../../../planejamento/uc26-listar-eventos/).

---

## 1. PAPEL E OBJETIVO

Atue como especialista em Engenharia de Software, Análise de Requisitos, TypeScript, NestJS 12, arquitetura em camadas, TDD (*Test-Driven Development*), Git e GitHub. Escreva em português técnico-acadêmico, objetivo e sem narrativa gamificada.

Objetivo: levar **um único caso de uso de consulta de um item por identificador** da entidade **`Event`** do ARENA XVIII (Sistema de Gestão de Atlética Universitária) da especificação à implementação verificada, reaproveitando o processo dos Materiais 01 a 13 e o padrão já consolidado no UC03 (Divulgar Evento) e no UC26 (Listar Eventos).

**Escopo de cada execução: um caso de uso e uma entidade.** Busca de outra entidade (Patrocinador, Associado etc.) ou outra operação (editar, remover, restaurar) é uma **nova execução**, com novas respostas em 3.0.

### Variáveis do processo (confirmadas na Etapa 3.0, nunca presumidas)

| Variável | Significado | Sugestão para este projeto (a confirmar) |
|---|---|---|
| `REF` | UC de referência: molde estrutural e régua de requisitos mínimos | UC26 — Listar Eventos (`docs/planejamento/uc26-listar-eventos/02-uc-listar-eventos.md`), o UC de consulta mais recente e completo (15 seções); alternativa: UC03 (`docs/casos-de-uso.md`, seção 5.3) |
| `ENTIDADE` | Entidade de domínio consultada | `Event` (`src/modules/events/entities/event.entity.ts`) |
| `CHAVE` | Atributo que localiza o item, lido da **classe** | `eventId` (UUID; chave primária em `event.orm-entity.ts`) |
| `CAMPOS` | Dados que a resposta retorna | `eventId`, `name`, `status`, `date`, `location` (os mesmos do item do UC26) |
| `ALVO` | UC de busca a criar ou validar | `UC27 — Buscar Evento por Identificador` (próximo código livre: o catálogo vai até UC25 e o UC26 já foi usado) |
| `ARTEFATOS` | Pasta dos artefatos desta execução | `docs/planejamento/uc27-buscar-evento/` (mesmo padrão de `uc26-listar-eventos/`) |

As sugestões **não** são decisões. Use-as apenas como opções nas perguntas de 3.0.

Siglas: **UC** (caso de uso), **DTO** (*Data Transfer Object*), **ADR** (*Architecture Decision Record*), **DoR** (*Definition of Ready*), **CA** (critério de aceite), **RN** (regra de negócio), **RF** (requisito funcional), **FA/FE** (fluxo alternativo / de exceção), **PR** (*Pull Request*), **UUID** (*Universally Unique Identifier*), **ORM** (*Object-Relational Mapping*). Códigos específicos seguem o padrão do projeto: `RN-UC27-xx`, `RF-UC27-xx`, `FA-UC27-xx`, `FE-UC27-xx`, `CA-UC27-xx` (ver `docs/casos-de-uso.md`, seção 1).

---

## 2. BASE DE REFERÊNCIA NESTE REPOSITÓRIO

### 2.1. Mapa de fontes (verificado na execução do UC26; confirme de novo, somente leitura)

| Fonte | Caminho real | O que extrair |
|---|---|---|
| Catálogo e convenções de UC | `docs/casos-de-uso.md` | Códigos, ator provisório "Diretoria", padrão `RN-UCnn-xx`, especificação do UC01 e do UC03 |
| Modelo conceitual | `docs/visao-geral.md` | RN01 (data, local, orçamento, responsáveis e atividades antes de divulgar) e ciclo de vida do Evento |
| Índice do planejamento | `docs/planejamento/README.md` | UC01–UC25, ondas, dependências |
| Especificação e artefatos do UC26 | `docs/planejamento/uc26-listar-eventos/00` a `07`, `batch-report.yaml`, `checkpoints/` | Molde de especificação, mapa de fontes, decisões, auditoria, matriz de evidências, roteiro de conclusão |
| Planejamento do UC03 (primeiro slice) | `docs/planejamento/01-01` a `01-13` | Formato de Epic, Sub-Issues, labels, Project |
| Prompts dos Materiais 01–05 e 08–13 | `docs/prompts/materiais/material-NN/` | Processo de cada material |
| Entregas dos Materiais 07–13 | `docs/entregas/material-07/` a `material-13/` | Contrato HTTP (11), auditoria arquitetural (12), coleção REST Client e `run-checks.sh` (13) |
| Material 06 e prompts 06–07 | **não existem** | Na execução do UC26, o estudante confirmou a ausência; não reconstruir de memória |
| `docs/adr/`, `docs/uc/`, `method/`, `project-profile.md` | **não existem** | Registrar como Observação; sem `state.yaml` nem validadores do método |
| Código de Eventos | `src/modules/events/`, `src/common/enum/`, `src/common/exceptions/`, `src/database/migrations/` | Estado real (seção 2.3) |
| Testes | `test/` e `src/**/*.spec.ts` | Convenções de nome e de configuração (seção 2.3) |
| Coleção HTTP | `http-rest-client/` | Organização por UC e `run-checks.sh` |

Se alguma fonte tiver mudado de lugar ou deixado de existir, **pare e pergunte** em uma única mensagem, como manda a seção 2.1 do `docs/prompts/casos-de-uso/uc26-listar-eventos/uc-listar.md`. Grave o mapa final em `00-uc-referencia.md`, na pasta `ARTEFATOS`.

### 2.2. Regras herdadas

1. Não invente requisitos, regras, endpoints, números de Issue/PR, portas, scripts, commits nem resultados. O que não estiver confirmado é **proposta** ou **pergunta**.
2. **Não acrescente atributos** a `Event` nem à resposta.
3. **Preserve nomes e assinaturas existentes**: `eventId` (nunca `id`), `Event.create`, `findEventById`, `save`, `listPublishedEvents`. A busca é **aditiva**.
4. O núcleo (entidade, `EventsService`, `IEventsRepository`) **não** depende de TypeORM nem de HTTP.
5. Mantenha separados o mapper HTTP (`src/modules/events/mappers/`) e o mapper de persistência (`persistence/event.mapper.ts`).
6. Não execute comandos destrutivos, não grave no banco de desenvolvimento (`arenaxviii-postgres`, porta 5432), não aplique migration fora do banco de testes (`postgres-test`, perfil `test`, porta 5434) e não publique nada no GitHub sem confirmação.
7. Não faça merge nem feche Issues automaticamente.
8. Não crie commits ou alterações artificiais.
9. Diferencie sempre **Planejado × Documentado × Proposto × Confirmado × Efetivamente executado**.
10. Classifique achados como **Observação**, **Problema**, **Evidência**, **Proposta** ou **Verificação**.

### 2.3. Estado atual do projeto que a busca precisa respeitar

Confirme cada item lendo o código antes de usá-lo; o que segue foi observado no estado posterior ao merge do UC26 (PR #107).

| Tema | Estado atual | Consequência para a busca |
|---|---|---|
| Entidade `Event` | `eventId`, `name`, `status` (via `getStatus()`), `date: Date \| null`, `location: string \| null`, `budget`, `responsibles`, `activities`, `createdAt`, `updatedAt` (via `getUpdatedAt()`), `deletedAt` | Decidir campo a campo o que é público; `budget`, `responsibles`, `activities` e metadados são candidatos a **não** sair |
| Estados (`EventStatus`) | `planning`, `planned`, `published`, `in_organization`, `rescheduled`, `cancelled`, `held`, `closed` | Decidir **quais estados a busca pública mostra**; o UC26 mostra só `published` |
| Invariante RN01 × schema | RN01 exige `date` e `location` para divulgar, mas o schema aceita nulos | O UC26 decidiu `500` genérico para evento elegível inconsistente (RN-UC26-12); decidir se a busca segue igual |
| Rotas existentes | `POST /events` (`controllers/events.controller.ts`), `GET /events` e `PATCH /events/:eventId/publish` (`events.controller.ts`, com `@UseFilters(EventsExceptionFilter)`) | A nova rota provável é `GET /events/:eventId`, no controller que já aplica o filtro |
| `IEventsRepository` | `findEventById` (sem filtro de estado nem de `deletedAt`), `save`, `listPublishedEvents` | **Não alterar `findEventById`**: a divulgação (UC03) precisa dele para achar eventos em `planned`. Criar operação nova (ex.: `findPublishedEventById`) |
| Adaptadores | `InMemoryEventsRepository` (usado com `NODE_ENV=test`) e `TypeOrmEventsRepository` (demais ambientes), escolhidos em `events.module.ts` | Mesma semântica nos dois |
| Erro 404 | `EventNotFoundException` (`src/common/exceptions/`) → `EventsExceptionFilter` → `{ statusCode: 404, message: "Event not found." }` (sem campo `error`) | Reaproveitar; não criar exceção paralela sem motivo |
| Erro 400 | `ValidationPipe` global (`main.ts`, `whitelist: true`, `transform: true`) → `{ statusCode: 400, message: [...], error: "Bad Request" }` | DTO de parâmetro com `@IsUUID()`, no padrão de `PublishEventParamsDto` |
| Erro 500 | Erro não tratado → `{ statusCode: 500, message: "Internal server error" }`; UC26 usa `EventListingDataInconsistencyException` para dado inconsistente | Decidir se reaproveita ou cria exceção própria |
| Identificador inválido | `eventId` é coluna `uuid` no PostgreSQL; hoje `PATCH /events/abc/publish` chega ao banco e vira `500` | Sem validação de UUID, a busca teria o mesmo defeito. Corrigir o PATCH **não** faz parte deste UC (registrar como Observação) |
| Migration | `1794873600000-create-events-table.ts`; `eventId` é chave primária | Busca por chave primária **não** exige migration nem índice |
| Testes | `pnpm test` (Vitest: `**/*.spec.ts` e `test/**/*.http-spec.ts`), `pnpm test:e2e` (`*.e2e-spec.ts`, memória), `pnpm test:integration` (`test/**/*.postgres.integration.test.ts`, banco `TEST_DB_*`) | Nomes sugeridos: `test/events-get.http-spec.ts`, `test/events-get.e2e-spec.ts`, casos novos em `test/events.postgres.integration.test.ts`, `src/modules/events/services/events-get.service.spec.ts` |
| Coleção HTTP | `http-rest-client/events/uc03-divulgar-evento/`, `events/uc26-listar-eventos/`, `containerizado/00` a `03` e `run-checks.sh` (modos: completo, `--durability`, `--uc26-readonly`) | Nova subpasta `events/uc27-buscar-evento/` e `containerizado/04-events-buscar-evento.http` |
| **Contrato anterior que vai mudar** | `run-checks.sh` (modo `--uc26-readonly`), `containerizado/03-events-listar-eventos.http` e `events/uc26-listar-eventos/events-controller.http` esperam **`404`** em `GET /events/rota-inexistente-uc26` | Com `GET /events/:eventId`, essa URL passa a responder **`400`** (não é UUID). Essas checagens mudam de propósito e cada mudança deve citar o CA que a autoriza; a prova de "rota inexistente" deve usar outra URL (ex.: `GET /events/<uuid>/inexistente` ou `/rota-inexistente-material-13`) |
| Ambiente | Docker Compose: `api` (porta 3000), `postgres` (5432), `postgres-test` (perfil `test`, 5434). No WSL, `localhost` pode não alcançar o Windows: usar o gateway em `BASE_URL` | Ver 4.5 |
| Branches | Padrão em uso: `feature/uc26-listar-eventos`, `feature/uc03-…` | Sugerir `feature/uc27-buscar-evento` |

---

## 3. ETAPA 1 — O CASO DE USO DE BUSCA EXISTE?

**Esta etapa não escreve código-fonte.** Ela só produz ou avalia a especificação.

### 3.0. Primeira ação obrigatória: perguntas iniciais

Envie **uma única mensagem** com as perguntas abaixo e **aguarde as respostas**. Não responda nenhuma por conta própria.

> **1. UC de referência (`REF`).** Qual UC uso como molde?
> - (a) **UC26 — Listar Eventos** (`docs/planejamento/uc26-listar-eventos/02-uc-listar-eventos.md`), sugerido;
> - (b) **UC03 — Divulgar Evento** (`docs/casos-de-uso.md`, seção 5.3);
> - (c) outra especificação (informe o caminho).
>
> **2. Entidade e chave.** Confirma `Event` como `ENTIDADE` e `eventId` como `CHAVE`? E o código `UC27 — Buscar Evento por Identificador` para o `ALVO`?
>
> **3. Visibilidade e dados retornados.**
> - Quais estados a busca mostra? (a) só `published`, coerente com o UC26 (sugerido); (b) qualquer estado não excluído; (c) outro conjunto.
> - Quais `CAMPOS` voltam? Mostrarei a tabela de atributos reais de `Event` (seção 2.3) para você escolher; a sugestão é `eventId`, `name`, `status`, `date` (ISO-8601) e `location`.
>
> **4. Destino dos artefatos e versionamento.** Gravo em `docs/planejamento/uc27-buscar-evento/` (sugerido) ou em outro caminho? Devo fazer commit dos artefatos ou deixá-los só no working tree?
>
> **5. Descrição prévia (módulo 0).** Você já tem a meia página pedida em `uc-buscar-por-que-este-metodo.md`, seção 7? Se sim, cole-a: ela é a **entrada** da Etapa 1, não requisito aprovado.

#### Regras sobre o `REF`

1. Leia **integralmente** o documento escolhido. Se não existir, pare e peça o caminho.
2. Extraia a estrutura de seções e os requisitos mínimos e **peça confirmação** da régua.
3. Adapte **a estrutura**, nunca as regras do `REF`: paginação, filtro por nome e ordenação do UC26 **não** se aplicam a uma busca por identificador.

#### Regras sobre os `CAMPOS`

1. Liste atributo por atributo: nome, tipo, origem (domínio, ORM, migration) e se aparece hoje em alguma resposta HTTP (`POST /events` devolve `eventId`, `status`, `createdAt`, `message`; `PATCH …/publish` devolve `eventId`, `status`, `updatedAt`, `message`; `GET /events` devolve os cinco campos do item).
2. Atributos internos (`budget`, `responsibles`, `activities`, `createdAt`, `updatedAt`, `deletedAt`) **não** saem sem confirmação explícita.
3. Registre a tabela `campo → retornado? → justificativa`; ela alimenta o DTO, os CAs e os testes de contrato.

#### Regras sobre os `ARTEFATOS`

1. Nenhum arquivo é gravado antes da resposta.
2. Nomes com prefixo ordenado, como no UC26: `00-uc-referencia.md`, `01-existencia-do-uc.md`, `02-uc-buscar-evento.md`, `03-planejamento-github.md`, e na Etapa 2 `04-auditoria-arquitetural-uc27.md`, `05-matriz-evidencias-uc27.md`, `06-roteiro-conclusao-uc27.md`, `07-relatorio-fatos-uc27.md`.
3. Nunca sobrescreva arquivo existente sem mostrar a diferença e obter autorização.
4. Commit só se o estudante pedir; push e PR exigem confirmação.

### 3.1. Verificar a existência do UC `ALVO`

Faça uma busca real (não de memória):

```bash
grep -rIn -E 'UC27|buscar evento|Buscar Evento|GET /events/:eventId|getEventById|findPublishedEventById' \
  docs src test http-rest-client 2>/dev/null
grep -rIn -E "@Get\(':?eventId'?\)|@Get\(':eventId'\)" src/modules/events 2>/dev/null
gh issue list --state all --limit 50 --search "UC27 OR \"Buscar Evento\""   # se o gh estiver autenticado; senão, avise que foi pulado
gh pr list --state all --limit 50 --search "UC27 OR \"buscar evento\""
```

Considere que o UC existe se houver **especificação documentada**. Um `@Get(':eventId')` sem especificação é **implementação sem especificação** (**Problema**).

Apresente a tabela **o que procurei · onde · o que encontrei** e conclua com:

- **Decisão A — Não existe** → 3.2.
- **Decisão B — Existe** → 3.3.

### 3.2. Decisão A — Criar a especificação

1. **Pergunte só o que falta**, em lote. As pendências típicas desta busca, com a proposta do assistente:

   | # | Decisão a confirmar | Proposta |
   |---|---|---|
   | P1 | Código e nome | UC27 — Buscar Evento por Identificador |
   | P2 | Rota | `GET /events/:eventId`, no controller que já aplica o `EventsExceptionFilter` |
   | P3 | Acesso | Público, sem autenticação, como o UC26 |
   | P4 | Estados visíveis | Só `published`; demais estados respondem como inexistente (`404`) |
   | P5 | Excluído logicamente (`deletedAt` preenchido) | `404`, sem revelar que existiu |
   | P6 | Identificador inválido | `400` no formato do `ValidationPipe`, via DTO com `@IsUUID()` (qualquer versão); o Service não é chamado |
   | P7 | Evento `published` com `date` ou `location` nulo | `500` genérico, como RN-UC26-12; decidir se reaproveita `EventListingDataInconsistencyException` (o nome cita "listing") ou cria exceção própria |
   | P8 | Falha de persistência | `500` genérico, sem SQL nem stack trace, como FE-UC26-02 |
   | P9 | Contrato do UC26 que muda | Aceitar que `GET /events/rota-inexistente-uc26` passe de `404` para `400` e trocar a prova de "rota inexistente" por outra URL |
   | P10 | DTO de resposta | Reaproveitar `ListEventsItemResponseDto` (mesmos campos) ou criar `GetEventResponseDto` com mapper próprio |

2. **Crie o documento** `02-uc-buscar-evento.md` com as seções do `REF` (no UC26: identificação, objetivo, atores, pré e pós-condições, fluxo principal, FA/FE, RN, validações, RF, considerações arquiteturais, CA, escopo, rastreabilidade, pendências e gate). Conteúdo mínimo:
   - Identificação: UC27, Buscar Evento por Identificador, ARENA XVIII, módulo Eventos, tipo consulta, entidade `Event`.
   - Fluxo principal numerado, de `GET /events/:eventId` até `200 OK`.
   - FAs: inexistente, excluído logicamente, estado não visível. FEs: identificador inválido, falha de persistência, dado inconsistente.
   - RNs `RN-UC27-xx`, cada uma marcada **Confirmada** ou **Candidata**.
   - Validações, incluindo o que **não** está definido.
   - RFs `RF-UC27-xx`, com a tabela de `CAMPOS`, e um RF de **aditividade**: `POST /events`, `PATCH /events/:eventId/publish` e `GET /events` mantêm contrato e testes (exceto a mudança aprovada em P9).
   - Considerações arquiteturais com as unidades de 4.2.
   - CAs `CA-UC27-xx` verificáveis, cada um ligado a RF/RN, e um CA dizendo que todo CA tem teste automatizado e cenário `.http`.
   - Escopo e fora do escopo: busca administrativa em qualquer estado, busca por nome (é do UC26), UC02, autenticação, validação de UUID no PATCH do UC03, novos atributos.
3. Gere a **rastreabilidade** (RN/RF/FA/FE → CA) e a **lista de perguntas em aberto**.

### 3.3. Decisão B — Comparar com a régua do `REF`

Não reescreva. Use a tabela de 17 requisitos mínimos da seção 3.3 do `../uc26-listar-eventos/uc-listar.md`, trocando o item 17 por: **"Chave, estados visíveis e dados retornados explícitos e coerentes com `Event` e com o UC26"**. Classifique como Completo, Completo com ressalvas ou Incompleto e proponha diffs sem editar.

### 3.4. Planejamento no GitHub (apenas proposta)

Grave `03-planejamento-github.md` no formato do `docs/planejamento/uc26-listar-eventos/03-planejamento-github.md`:

- Epic `[UC27] Buscar Evento por Identificador` e ≥ 5 Sub-Issues (sem Sub-Issue por fase RED/GREEN/REFACTOR). Sugestão: contrato do Repository; adaptador TypeORM; adaptador em memória; Service; endpoint com DTOs e mapper; verificação integrada; coleção REST Client e `run-checks.sh`.
- Labels conforme `docs/planejamento/01-07-plano-labels.md` e o UC26 (ex.: `uc:UC27`), sem afirmar que existem no GitHub sem verificar.
- Responsáveis "A definir" se não informados (equipe: Adriel Ostrovski, Bolivar Torres Neto, Luna Ribeiro, segundo `docs/visao-geral.md`); estado inicial `Backlog`.
- Nada é criado no GitHub nesta etapa.

### 3.5. GATE — pare aqui

Termine com:

1. A decisão (A ou B) e o documento criado ou o parecer.
2. Os valores confirmados de `REF`, `ENTIDADE`, `CHAVE`, `CAMPOS`, `ALVO` e `ARTEFATOS`.
3. As perguntas ainda abertas.
4. A frase: **"Etapa 1 concluída. Aguardo sua validação do caso de uso para iniciar a implementação."**

Registre a aprovação com data e hora, como em `00-uc-referencia.md` do UC26. **Não inicie a Etapa 2 sem aprovação explícita.** Pergunta crítica sem resposta (estados visíveis, campos, P9) bloqueia a implementação.

---

## 4. ETAPA 2 — IMPLEMENTAÇÃO (somente após o gate)

### 4.1. Pré-requisitos

- UC27 aprovado, com `CHAVE`, `CAMPOS` e estados visíveis confirmados.
- Working tree limpo ou com alterações explicadas; `main` atualizada (`git fetch`, `git status`).
- Linha de base real: `pnpm install --frozen-lockfile`, `pnpm build`, `pnpm lint`, `pnpm test`, `pnpm test:e2e`. Falha anterior à sua mudança é **linha de base**.
- `pnpm test:integration` só com o banco de testes: `docker compose --profile test up -d postgres-test` e variáveis `TEST_DB_*` do `.env` (nunca o banco de desenvolvimento).

### 4.2. Unidades de trabalho (refinar com o UC aprovado)

| # | Unidade | Arquivos prováveis | Observação |
|---|---|---|---|
| 1 | Contrato do Repository | `repositories/events.repository.interface.ts` | Operação nova (ex.: `findPublishedEventById(eventId): Promise<Event \| null>`); `findEventById`, `save` e `listPublishedEvents` intactos |
| 2 | Adaptador em memória | `repositories/in-memory-events.repository.ts` (+ `.spec.ts`) | Filtra estado e `deletedAt`; devolve clone, como os métodos atuais. `events.repository.memory.ts` é reexportação legada: não duplicar lógica ali |
| 3 | Adaptador TypeORM | `persistence/typeorm-events.repository.ts` | `where: { eventId, status: 'published', deletedAt: IsNull() }`; conversão por `EventMapper.toDomain`. Sem migration |
| 4 | Service | `services/events.service.ts` (+ spec) | Ex.: `getEventById(eventId)`; lança `EventNotFoundException` na ausência; sem HTTP/ORM |
| 5 | Fronteira HTTP | `events.controller.ts`, `dtos/get-event-params.dto.ts`, DTO de resposta, `mappers/get-event-response.mapper.ts`, `events-exception.filter.ts` (só se P7 criar exceção nova) | `@Get(':eventId')` declarado de forma que não capture `PATCH :eventId/publish` nem `GET /events` |
| 6 | Testes | `test/events-get.http-spec.ts` (contrato com Service mockado), `test/events-get.e2e-spec.ts` (app em memória, sem mocks), casos em `test/events.postgres.integration.test.ts` (transação revertida, como as fixtures do UC26) | Um teste por CA, FA e FE; incluir o "não altera dados" |
| 7 | Coleção HTTP e `run-checks.sh` | ver 4.2.1 | Inclui a mudança de contrato de P9 |
| 8 | Documentação | `http-rest-client/containerizado/README.md`, `docs/entregas/material-13/13-02-estrutura-colecao.md` (árvore da coleção), `docs/casos-de-uso.md` e `docs/planejamento/README.md` (só se o estudante autorizar registrar o UC27 no catálogo) | Sem ADR: o repositório não tem `docs/adr/`; registrar decisões no próprio documento do UC |

#### 4.2.1. Cenários `.http`

```text
http-rest-client/
├── events/
│   ├── uc03-divulgar-evento/          (existente, não alterar)
│   ├── uc26-listar-eventos/           (existente; só a checagem de "rota inexistente", se P9 aprovado)
│   └── uc27-buscar-evento/
│       ├── events-controller.http     requisições do ciclo de implementação
│       └── test-scenarios.http        um cenário por CA/FA/FE
└── containerizado/
    ├── 03-events-listar-eventos.http  (ajustar só a "rota inexistente", se P9 aprovado)
    ├── 04-events-buscar-evento.http   somente leitura (GET)
    ├── README.md                      tabela de arquivos e o que o script confere
    └── run-checks.sh                  novas checagens UC27 (Esperado × Obtido)
```

Regras:

1. Cada título traz o esperado e o item coberto, no estilo já usado: `### Busca de evento inexistente → esperado: 404 Not Found`.
2. Cobrir no mínimo: evento `published` (`200`), UUID inexistente (`404`), identificador não UUID (`400`) e a nova prova de rota inexistente (`404`). Evento excluído, não divulgado e inconsistente dependem de dados preparados: ficam nos testes E2E/integração, e o `.http` registra que não há fixture no banco de desenvolvimento.
3. No `run-checks.sh`, sugerir um modo `--uc27-readonly` (só `GET`, sem Docker nem gravação), espelhando `--uc26-readonly`, e acrescentar as checagens UC27 aos modos existentes sem remover as do UC03/UC26.
4. Não há evento `published` no banco de desenvolvimento (constatado no UC26). O `200` contra a API real só pode ser provado com dado publicado; sem autorização para preparar esse dado (o UC02 não está implementado), registre **Aguardando evidência** e use a prova dos testes isolados.

### 4.3. Ciclo por unidade (Materiais 04–05)

1. Vincule a unidade à Sub-Issue; **pergunte** antes de criar Issue ou branch. Branch sugerida: `feature/uc27-buscar-evento` (padrão do UC26).
2. **RED:** teste a partir de um CA; rode e cole a saída real; confirme que falha pelo motivo certo (ex.: método inexistente, `GET /events/<uuid>` respondendo `404` de rota em vez do esperado).
3. **GREEN:** mínimo necessário; rode o teste e a suíte relacionada; cole a saída.
4. **REFACTOR:** só com evidência; "não refatorar" é válido se justificado.
5. **Regressão:** `test/events-create.http-spec.ts`, `test/events-publish.http-spec.ts`, `test/events-listing.*`, `test/events.e2e-spec.ts` e `test/events.integration.spec.ts` continuam passando sem alteração.
6. Commit pequeno, mensagem no padrão do repositório (`feat(uc27): …`, `test(uc27): …`), referenciando a Issue. Sem push nem PR sem confirmação.

### 4.4. Contrato HTTP a verificar (Esperado × Obtido)

- `200`: corpo com **exatamente** os `CAMPOS`, `date` em ISO-8601, `status` como string do enum.
- `404` para inexistente, excluído e estado não visível, todos com o **mesmo** corpo `{ statusCode: 404, message: "Event not found." }` (não pode revelar a diferença).
- `400` para identificador não UUID, sem chamada ao Service (verificar com o mock no `http-spec`).
- `500` genérico para falha de persistência e para dado inconsistente, sem detalhes internos.
- Nenhum campo interno vaza (incluir um campo extra no objeto de teste, como `internalNote` em `events-listing.http-spec.ts`, e provar que não sai).
- `GET /events`, `POST /events` e `PATCH /events/:eventId/publish` inalterados.
- Contrato substituído (P9): cada teste ou checagem alterada cita o CA que autoriza a mudança.

### 4.5. Verificação e evidências

Execute e registre a saída real de `pnpm build`, `pnpm lint`, `pnpm test`, `pnpm test:e2e`, `pnpm test:integration` (banco `postgres-test`) e `bash -n http-rest-client/containerizado/run-checks.sh`.

Ambiente containerizado (**cada item exige autorização expressa**):

- Reconstruir só a API: `docker compose up -d --build api`.
- `run-checks.sh --uc27-readonly` (e `--uc26-readonly`): só `GET`, não grava.
- `run-checks.sh` completo e `--durability`: **gravam** um evento `planning` no banco de desenvolvimento e `--durability` reinicia o contêiner `api`.
- No Bash do WSL, se `localhost` não alcançar a API no Windows, defina `BASE_URL` com o gateway (`ip route show default`) **dentro** do comando Bash.

Confirme a pureza arquitetural (Material 12): `event.entity.ts` sem imports de NestJS/TypeORM, Service sem TypeORM e sem DTO HTTP, Controller sem TypeORM, `IEventsRepository` sem tipos ORM.

### 4.6. Encerramento

1. Sem `method/` nem `state.yaml` neste repositório: **não** os crie. Faça a conferência manual somente leitura (caminhos citados existem; Issues/PRs citados existem via `gh`, ou **Aguardando evidência**; cada CA aparece na matriz com o teste que o prova; nomes de testes citados existem por `grep`).
2. Grave `04-auditoria-arquitetural-uc27.md`, `05-matriz-evidencias-uc27.md` e `07-relatorio-fatos-uc27.md`, no formato dos equivalentes do UC26.
3. Grave `06-roteiro-conclusao-uc27.md` (formato de `06-roteiro-conclusao-uc26.md` e de `docs/entregas/material-12/12-roteiro-conclusao-uc03.md`): tabela **Passo · Ação · Situação**, provas disponíveis, ressalvas e encerramento. **Não** execute merge nem feche Issues.

---

## 5. FORMATO DAS RESPOSTAS

- Etapa 1: uma seção por item de 3.0 a 3.5, com tabelas.
- Etapa 2: por unidade, com objetivo, arquivos tocados, saída RED, saída GREEN, decisão de refatoração, regressão e commit sugerido.
- Termine cada resposta com **"Próximo passo"** e **"Perguntas em aberto"**.
- Artefatos só na pasta `ARTEFATOS`; cenários `.http` conforme 4.2.1; resumo final conforme a seção 7. Liste os arquivos gravados com o caminho completo.

## 6. PRIMEIRA RESPOSTA

A primeira resposta é **apenas** a mensagem de 3.0, sem busca, código ou documentos. Depois das respostas, confirme o mapa de fontes de 2.1 (somente leitura) e só então apresente 3.1.

## 7. RESUMO FINAL DA EXECUÇÃO (arquivo)

Ao concluir a Etapa 2, ou quando o estudante pedir, grave `docs/prompts/casos-de-uso/uc27-buscar-evento/uc-buscar-resumo-da-execucao-uc27.md`, em texto corrido e linguagem simples, no mesmo formato de [`../uc26-listar-eventos/uc-listar-resumo-da-execucao-uc26.md`](../uc26-listar-eventos/uc-listar-resumo-da-execucao-uc26.md): ponto de partida; decisões confirmadas; Etapa 1 e planejamento; implementação; TDD, testes e evidências (tabela com os comandos e resultados reais); o que não foi executado; artefatos e pendências. Só fatos desta execução; números de Issue, PR e commit apenas se retornados por um comando. Termine com o caminho do arquivo, **"Próximo passo"** e **"Perguntas em aberto"**.
