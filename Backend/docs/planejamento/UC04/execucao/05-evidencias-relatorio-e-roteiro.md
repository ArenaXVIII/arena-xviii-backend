# UC04 — Evidências, relatório de fatos e roteiro

**Data:** 2026-12-01

## Matriz de evidências

Testes executados e passando: entidade `src/modules/events/entities/event-start-sales.entity.spec.ts`; service `src/modules/events/services/events-start-sales.service.spec.ts`; contrato `test/events-start-sales.http-spec.ts`; E2E `test/events-start-sales.e2e-spec.ts`; PostgreSQL `test/events.postgres.integration.test.ts` › "UC02: …" (estendido com o UC04).

| CA | Teste que prova | Situação |
|---|---|---|
| CA-UC04-01 | entidade › CA-UC04-01; service › CA-UC04-01; contrato › CA-UC04-01; E2E › CA-UC04-01/02/06; PostgreSQL | Coberto |
| CA-UC04-02 | entidade › CA-UC04-02 (7 estados); service › CA-UC04-02; contrato (409); E2E | Coberto |
| CA-UC04-03 | service › CA-UC04-03; contrato (404); E2E › CA-UC04-03/04; `--uc04-readonly` | Coberto |
| CA-UC04-04 | contrato › CA-UC04-04; E2E; `--uc04-readonly` | Coberto |
| CA-UC04-05 | service › CA-UC04-05; contrato (500) | Coberto |
| CA-UC04-06 | E2E › CA-UC04-01/02/06 (ciclo completo; `GET /events/:eventId` → 404 depois); PostgreSQL (`findPublishedEventById` → null) | Coberto |
| CA-UC04-07 | Suítes anteriores sem alteração; `--uc02/26/27/28-readonly` | Coberto |

## Fatos

| Verificação | Resultado |
|---|---|
| Linha de base (fim do UC02) | `pnpm test` 107; `pnpm test:e2e` 33; `pnpm test:integration` 7 |
| RED | 18 falhas (`startSales is not a function`; rota respondendo `404`) e 2 no E2E |
| GREEN | `pnpm build` e `pnpm lint` exit 0; `pnpm test` 21 arquivos/125; `pnpm test:e2e` 7 arquivos/35; `pnpm test:integration` 7 |
| REFACTOR | Três DTOs de parâmetro idênticos (`@IsUUID() eventId`) unificados em `EventIdParamsDto` (commit `3c93f4a`); mesmas contagens após a mudança |
| API `NODE_ENV=test` (porta 3004) | `--uc04-readonly` 2/2; `--uc02` 4/4; `--uc28` 5/5; `--uc27` 4/4; `--uc26` 15/15 |

## Roteiro

| Passo | Ação | Situação |
|---|---|---|
| 1 | Decisões e especificação | Feito (`4c9886b`) |
| 2 | Implementação, testes e refactor | Feito (`bda99bb`, `3c93f4a`) |
| 3 | Coleção `.http`, `run-checks.sh` e documentação | Feito (commit desta documentação) |
| 4 | Decidir se eventos `in_organization` devem continuar na consulta pública (UC26/UC27) | Pendente (estudante) |
| 5 | Responder D01/D02 (ingressos × inscrições; preço, vagas, prazo) antes do UC05 | Pendente (estudante) |
| 6 | Push e PRs na ordem UC27 → UC28 → UC02 → UC04 | Pendente (estudante) |
