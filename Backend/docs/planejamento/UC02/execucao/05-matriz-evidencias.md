# UC02 — Matriz de evidências

Testes executados em 2026-12-01, todos passando. Arquivos: entidade `src/modules/events/entities/event-planning.entity.spec.ts`; service `src/modules/events/services/events-planning.service.spec.ts`; contrato `test/events-planning.http-spec.ts`; E2E `test/events-planning.e2e-spec.ts`; PostgreSQL `test/events.postgres.integration.test.ts` › "UC02: defining the planning…".

| CA | Teste que prova | Situação |
|---|---|---|
| CA-UC02-01 | entidade › CA-UC02-01 (dois casos); service › CA-UC02-01; contrato › CA-UC02-01; E2E › CA-UC02-01/10; PostgreSQL › UC02 | Coberto |
| CA-UC02-02 | entidade › CA-UC02-02; E2E › CA-UC02-02/06 | Coberto |
| CA-UC02-03 | entidade › CA-UC02-03 (6 estados); service › CA-UC02-03; contrato (409); E2E › CA-UC02-03/04/05/07 | Coberto |
| CA-UC02-04 | entidade › CA-UC02-04; contrato › CA-UC02-04; E2E › CA-UC02-03/04/05/07 | Coberto |
| CA-UC02-05 | entidade › CA-UC02-05 (−1, 10.555, ∞, NaN); contrato (422); E2E | Coberto |
| CA-UC02-06 | entidade › CA-UC02-06; contrato (422); E2E › CA-UC02-02/06 | Coberto |
| CA-UC02-07 | service › CA-UC02-07 (inexistente e excluído); contrato (404); E2E; `--uc02-readonly` | Coberto |
| CA-UC02-08 | contrato › CA-UC02-08 (6 casos, Service não chamado); `--uc02-readonly` | Coberto |
| CA-UC02-09 | service › CA-UC02-09; contrato (500) | Coberto |
| CA-UC02-10 | E2E › CA-UC02-01/10 (planejar → divulgar → `GET /events/:eventId` → `GET /events`); PostgreSQL › UC02 (`publish()` após reler); verificação manual na API em memória | Coberto |
| CA-UC02-11 | Suítes anteriores sem alteração; `--uc26/27/28-readonly` | Coberto |
| `run-checks.sh` completo (grava no banco de desenvolvimento) | — | Aguardando evidência (exige autorização) |
