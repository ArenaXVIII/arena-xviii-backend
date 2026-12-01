# UC09 — Evidências, relatório de fatos e roteiro

**Data:** 2026-12-01

## Matriz de evidências

Testes executados e passando: entidade `src/modules/events/entities/event-cancel.entity.spec.ts`; service `src/modules/events/services/events-cancel.service.spec.ts`; contrato `test/events-cancel.http-spec.ts`; E2E `test/events-cancel.e2e-spec.ts`; PostgreSQL `test/events.postgres.integration.test.ts` › "UC09: …".

| CA | Teste que prova | Situação |
|---|---|---|
| CA-UC09-01 | entidade › CA-UC09-01 (os 4 motivos); service › CA-UC09-01; contrato › CA-UC09-01; E2E › CA-UC09-01/07; PostgreSQL | Coberto |
| CA-UC09-02 | entidade › CA-UC09-02 (7 estados); service › CA-UC09-02; contrato (409); E2E (planning → 409) | Coberto |
| CA-UC09-03 | entidade › CA-UC09-03 (`null`, `""`, `weather`, maiúsculas); contrato › CA-UC09-03; E2E › CA-UC09-03/04/05 | Coberto |
| CA-UC09-04 | service › CA-UC09-04; contrato (404); E2E; `--uc09-readonly` | Coberto |
| CA-UC09-05 | contrato › CA-UC09-05; E2E; `--uc09-readonly` | Coberto |
| CA-UC09-06 | service › CA-UC09-06; contrato (500) | Coberto |
| CA-UC09-07 | entidade › CA-UC09-07 (renomear, divulgar, vender, remarcar, planejar e cancelar de novo falham); E2E (409 em cancelar/remarcar/renomear; `GET` → 404); PostgreSQL (`findPublishedEventById` → null) | Coberto |
| CA-UC09-08 | Suítes anteriores sem alteração; 7 modos somente leitura | Coberto |
| Restrição da coluna | PostgreSQL: `cancellationReason = 'weather'` rejeitado pelo `CHECK` | Coberto |

## Fatos

| Verificação | Resultado |
|---|---|
| Linha de base (fim do UC08) | `pnpm test` 165; `pnpm test:e2e` 38; `pnpm test:integration` 7 |
| RED | 28 falhas (`event.cancel is not a function`, `service.cancelEvent is not a function`, rota `404`) e 2 no E2E |
| GREEN | `pnpm build` e `pnpm lint` exit 0; `pnpm test` 193; `pnpm test:e2e` 40; `pnpm test:integration` 8 |
| Migration | `AddCancellationReasonToEvents1796515200000` aplicada no banco de testes; **pendente** no banco de desenvolvimento (junto com a do UC08) |
| API `NODE_ENV=test` (porta 3009) | `--uc09` 3/3; `--uc08` 3/3; `--uc04` 4/4; `--uc02` 4/4; `--uc28` 5/5; `--uc27` 4/4; `--uc26` 15/15 |

## Roteiro

| Passo | Ação | Situação |
|---|---|---|
| 1 | Decisões, especificação, implementação, coleção e documentação | Feito |
| 2 | Aplicar as migrations do UC08 e do UC09 no banco de desenvolvimento | Pendente (estudante) |
| 3 | Validar D01 (motivo fechado nos 4 da RN06) e D02 (só `in_organization`) | Pendente (estudante) |
| 4 | Push e PRs na ordem UC27 → UC28 → UC02 → UC04 → UC08 → UC09 | Pendente (estudante) |
