# UC08 — Evidências, relatório de fatos e roteiro

**Data:** 2026-12-01

## Matriz de evidências

Testes executados e passando: entidade `src/modules/events/entities/event-reschedule.entity.spec.ts`; service `src/modules/events/services/events-reschedule.service.spec.ts`; contrato `test/events-reschedule.http-spec.ts`; E2E `test/events-reschedule.e2e-spec.ts`; PostgreSQL `test/events.postgres.integration.test.ts` › "UC02: …" (estendido com UC04 e UC08).

| CA | Teste que prova | Situação |
|---|---|---|
| CA-UC08-01 | entidade › CA-UC08-01 (`weather` e `venue`); service › CA-UC08-01; contrato › CA-UC08-01; E2E › CA-UC08-01/07; PostgreSQL (status e motivo relidos) | Coberto |
| CA-UC08-02 | entidade › CA-UC08-02 (7 estados, inclusive `published`); service › CA-UC08-02; contrato (409); E2E (divulgado → 409; já remarcado → 409) | Coberto |
| CA-UC08-03 | entidade › CA-UC08-03 (`null`, `""`, texto livre, maiúsculas); contrato › CA-UC08-03; E2E › CA-UC08-03/04/05 | Coberto |
| CA-UC08-04 | service › CA-UC08-04; contrato (404); E2E; `--uc08-readonly` | Coberto |
| CA-UC08-05 | contrato › CA-UC08-05; E2E; `--uc08-readonly` | Coberto |
| CA-UC08-06 | service › CA-UC08-06; contrato (500) | Coberto |
| CA-UC08-07 | E2E › CA-UC08-01/07 (remarcar → UC02 mesma data 422 → data nova 200 `planned`) | Coberto |
| CA-UC08-08 | Suítes anteriores sem alteração; `--uc02/04/26/27/28-readonly` | Coberto |
| Restrição da coluna | PostgreSQL: `UPDATE … rescheduleReason = 'money'` rejeitado pelo `CHECK` da migration | Coberto |

## Fatos

| Verificação | Resultado |
|---|---|
| Linha de base (fim do UC04) | `pnpm test` 140; `pnpm test:e2e` 36; `pnpm test:integration` 7 |
| RED | 25 falhas (`event.reschedule is not a function`, `service.rescheduleEvent is not a function`, rota `404`) e 2 no E2E |
| GREEN | `pnpm build` e `pnpm lint` exit 0; `pnpm test` 165; `pnpm test:e2e` 38; `pnpm test:integration` 7 |
| Migration | `AddRescheduleReasonToEvents1796428800000` aplicada no banco de testes; **pendente** no banco de desenvolvimento |
| API `NODE_ENV=test` (porta 3008) | `--uc08-readonly` 3/3; `--uc04` 4/4; `--uc02` 4/4; `--uc28` 5/5; `--uc27` 4/4; `--uc26` 15/15 |
| Ambiente | O contêiner `arenaxviii-postgres-test` estava parado na primeira tentativa (`ECONNREFUSED :5434`); foi religado com `docker compose --profile test up -d postgres-test` |

## Roteiro

| Passo | Ação | Situação |
|---|---|---|
| 1 | Decisões e especificação | Feito (`485122a`) |
| 2 | Implementação, testes, coleção e documentação | Feito (commits desta etapa) |
| 3 | Aplicar `AddRescheduleReasonToEvents1796428800000` no banco de desenvolvimento | Pendente (estudante) |
| 4 | Validar D01 (divulgado não remarca) e D02 (só clima/local) | Pendente (estudante) |
| 5 | Decidir se `rescheduled` deve aparecer na consulta pública | Pendente (estudante) |
| 6 | Push e PRs na ordem UC27 → UC28 → UC02 → UC04 → UC08 | Pendente (estudante) |
