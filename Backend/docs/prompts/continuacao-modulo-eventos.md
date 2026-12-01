# Prompt de continuação — Módulo de Eventos (ARENA XVIII)

Você vai continuar a implementação do backend NestJS do ARENA XVIII. Escreva em português técnico. Leia este documento inteiro antes de agir.

## 1. Contexto

- Repositório: `arena-xviii-backend`. Backend em `Backend/`, frontend (vazio) em `Frontend/`. Rode todos os comandos dentro de `Backend/`.
- Stack: NestJS 12, TypeScript, TypeORM + PostgreSQL, Vitest, pnpm, Docker Compose.
- **Escopo: somente o módulo de Eventos.** Não implemente Financeiro, Patrocínios, Associados, Esportes nem Estoque.
- Catálogo de casos de uso: `docs/casos-de-uso.md` (seção 5). Planejamento do Material 01 de cada UC (rotas e códigos HTTP propostos, hipóteses H01/H02, dúvidas D0x): `docs/planejamento/UCnn/01-01-analise-tecnica.md`.

## 2. O que já está pronto

| UC | Rota | Branch |
|---|---|---|
| UC01 Cadastrar | `POST /events` | main |
| UC03 Divulgar | `PATCH /events/:eventId/publish` | main |
| UC26 Listar | `GET /events` | main |
| UC27 Buscar | `GET /events/:eventId` | `feature/uc27-buscar-evento` |
| UC28 Alterar nome | `PATCH /events/:eventId` | `feature/uc28-alterar-evento` |
| UC02 Planejar | `PUT /events/:eventId/planning` | `feature/uc02-definir-planejamento` |
| UC04 Iniciar vendas | `PATCH /events/:eventId/start-sales` (`ticketPrice`, `salesDeadline`) | `feature/uc04-iniciar-vendas` |
| UC08 Remarcar | `PATCH /events/:eventId/reschedule` (`reason`: `weather`\|`venue`) | `feature/uc08-remarcar-evento` |
| UC09 Cancelar | `PATCH /events/:eventId/cancel` (`reason`: `budget`\|`venue`\|`insufficient_sales`\|`supplier`) | `feature/uc09-cancelar-evento` |

As branches são **encadeadas** (cada uma criada a partir da anterior) e só existem localmente. A mais recente é `feature/uc09-cancelar-evento`: crie a próxima a partir dela (`feature/uc10-registrar-realizacao`, e assim por diante).

## 3. O que falta, nesta ordem

1. **UC10 — Registrar Realização** (`in_organization` → `held`). Material 01 propõe `PATCH /events/:eventId/held`, FA01 → 404, FA02 → 409, FA03 → 409. RN-UC10-02 (candidata): só a partir da data do evento — receba `now` como parâmetro opcional no domínio para testar.
2. **UC05 — Registrar Inscrição**: compra de **ingresso** de um evento `in_organization`, com **nome e e-mail** do comprador; nasce `pending`. Entidade nova (ex.: `Ticket`/`Registration`) dentro do módulo de Eventos, com tabela e migration próprias. Respeitar `salesDeadline` do evento.
3. **UC06 — Confirmar Inscrição**: confirmar registra **no próprio ingresso** que o pagamento foi feito (valor = `ticketPrice` do evento); ingresso de preço `0` confirma sem pagamento. Sem módulo Financeiro. Ingresso já confirmado → 409.
4. **UC07 — Acompanhar Tarefas**: Tarefa simples do evento (descrição obrigatória, responsável opcional, estado `pending`/`done`); criar, listar e concluir; só para eventos `in_organization`.
5. **UC11 — Fechamento Financeiro simplificado** (`held` → `closed`): receita = soma dos ingressos confirmados; despesas informadas no corpo do pedido; bloqueia se houver ingresso pendente (RN05); grava o resultado no evento.

Todas essas decisões já foram tomadas pela estudante. Pergunte somente diante de lacuna real (ex.: formato exato de um campo que a especificação não define).

## 4. Padrões obrigatórios (siga o que já existe no código)

- **Domínio** (`src/modules/events/entities/event.entity.ts`): cada transição é um método da entidade que valida o estado, lança **exceções de domínio** (`src/common/exceptions/`, classes que estendem `Error`) e só então altera o estado e `updatedAt`. Atributos são privados com getters. Recusa não altera nada.
- **Service** (`services/events.service.ts`): busca com `findEventById`; inexistente **ou** `deletedAt` preenchido → `EventNotFoundException`; chama o domínio; `save`; devolve DTO de resposta `{ eventId, status, …, updatedAt, message }`. Sem exceções HTTP no Service.
- **Controller** (`events.controller.ts`, que já aplica `EventsExceptionFilter`): params com `EventIdParamsDto` (`@IsUUID()` → 400). DTO de corpo valida **só formato** (tipo errado → 400, campos `@IsOptional`); ausência e regra de negócio são do domínio (422).
- **Filtro** (`events-exception.filter.ts`): mapeia cada exceção nova (404/409/422). Erro não mapeado vira `500` genérico.
- **Persistência**: atributo novo → coluna em `persistence/event.orm-entity.ts`, `persistence/event.mapper.ts` (nos dois sentidos), clone em `repositories/in-memory-events.repository.ts` e **migration** nova em `src/database/migrations/` registrada em `src/app.module.ts`, `src/database/data-source.ts` e `test/events.postgres.integration.test.ts`. Enums em colunas `text` com `CHECK`.
- Estados públicos: constante `PUBLIC_EVENT_STATUSES` (`published`, `in_organization`). Não mude sem pedir.

## 5. Método (TDD) para cada UC

1. Grave as decisões e os critérios de aceite em `docs/planejamento/UCnn/execucao/00-decisoes-e-especificacao.md` (modelo: `docs/planejamento/UC09/execucao/`). Commit `docs(ucnn): …`.
2. **RED**: crie primeiro as classes de exceção; depois escreva os testes e rode. Confirme que falham **pelo motivo certo** (método inexistente, rota `404`):
   - `src/modules/events/entities/event-<op>.entity.spec.ts`
   - `src/modules/events/services/events-<op>.service.spec.ts`
   - `test/events-<op>.http-spec.ts` (Service mockado; inclua um campo extra para provar que não vaza)
   - `test/events-<op>.e2e-spec.ts` (app em memória, fluxo completo pela API)
   - caso novo em `test/events.postgres.integration.test.ts` (transação revertida)
3. **GREEN**: implementação mínima. Rode `pnpm build`, `pnpm lint`, `pnpm test`, `pnpm test:e2e`, `pnpm test:integration`. Nenhum teste anterior pode quebrar.
4. **REFACTOR** só com evidência (duplicação real).
5. Coleção REST Client: `http-rest-client/events/ucnn-<operacao>/test-scenarios.http` e `http-rest-client/containerizado/NN-events-<operacao>.http` (só cenários que não gravam). No `run-checks.sh`, adicione `--ucnn-readonly` e as checagens no modo completo **depois** do bloco UC09 (o evento criado pelo script está `planned`; não grave nada no banco de desenvolvimento). Atualize `http-rest-client/containerizado/README.md` e `docs/entregas/material-13/13-02-estrutura-colecao.md`.
6. Grave `docs/planejamento/UCnn/execucao/05-evidencias-relatorio-e-roteiro.md` com a matriz CA → teste e os números **reais** das execuções.
7. Commits pequenos (`feat(ucnn): …`, `test(ucnn): …`, `docs(ucnn): …`), terminando com a linha de coautoria do seu agente.

## 6. Ambiente e cuidados

- `Backend/.env` existe. Banco de desenvolvimento: contêiner `arenaxviii-postgres` (porta 5432). Banco de testes: `docker compose --profile test up -d postgres-test` (porta 5434). Se `pnpm test:integration` der `ECONNREFUSED :5434`, suba o contêiner de testes.
- O serviço Windows `postgresql-x64-17` deve ficar **parado**; se voltar a rodar, `localhost:5432` cai nele e dá `auth_failed`.
- `run-checks.sh` precisa continuar com fim de linha **LF** e modo `100755` (confira com `git ls-files --eol` e `git ls-files -s`).
- Para testar a API sem banco: `pnpm build` e `NODE_ENV=test PORT=30xx node dist/main` (repositório em memória); depois encerre o processo.
- **Não faça sem autorização da estudante:** aplicar migrations no banco de desenvolvimento (as do UC08 e UC09 estão pendentes lá), executar o `run-checks.sh` completo (grava dados), `git push`, abrir PRs ou Issues, merge.
- Não invente requisitos; registre como "candidata" toda regra que não veio da especificação nem da estudante.
