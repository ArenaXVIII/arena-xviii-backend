# UC28 — Matriz de evidências (tabela de cobertura)

Todos os testes citados foram executados em 2026-12-01 (`pnpm test`, `pnpm test:e2e`, `pnpm test:integration`) e passaram. Arquivos: entidade `src/modules/events/entities/event-rename.entity.spec.ts`; service `src/modules/events/services/events-update.service.spec.ts`; contrato `test/events-update.http-spec.ts`; E2E `test/events-update.e2e-spec.ts`; PostgreSQL `test/events.postgres.integration.test.ts`.

| Item | Teste que prova | Situação |
|---|---|---|
| Fluxo principal / CA-UC28-01 | entidade › CA-UC28-01/02; service › CA-UC28-01; contrato › CA-UC28-01/04; E2E › CA-UC28-01/02/04 e CA-UC28-01 (evento `planning`); PostgreSQL › UC28 | Coberto |
| CA-UC28-02 (demais atributos iguais) | entidade › CA-UC28-01/02; E2E › CA-UC28-01/02/04; PostgreSQL › UC28 | Coberto |
| CA-UC28-03 / FA-01 (mesmo nome) | entidade › CA-UC28-03; E2E › CA-UC28-03 | Coberto |
| CA-UC28-04 / FA-02 (atributos ignorados) | contrato › CA-UC28-01/04; E2E › CA-UC28-01/02/04 | Coberto |
| CA-UC28-05 / FE-01 (`eventId` inválido) | contrato › CA-UC28-05; E2E › CA-UC28-05/07/09; `run-checks.sh --uc28-readonly` | Coberto |
| CA-UC28-06 / FE-02 (inexistente/excluído) | service › CA-UC28-06/09; contrato › CA-UC28-06; E2E › CA-UC28-06/09; `--uc28-readonly` | Coberto |
| CA-UC28-07 / FE-03, FE-04 (nome inválido) | entidade › CA-UC28-07/09; service › CA-UC28-07/09; contrato › CA-UC28-07 (400 e 422); E2E › CA-UC28-05/07/09; `--uc28-readonly` | Coberto |
| CA-UC28-08 / FE-05 (estado bloqueado) | entidade › CA-UC28-08/09; contrato › CA-UC28-08; E2E › CA-UC28-08/09 | Coberto |
| CA-UC28-09 (recusa não grava) | entidade › CA-UC28-07/09 e 08/09; service (save não chamado); E2E › CA-UC28-05/07/09, 06/09, 08/09 | Coberto |
| CA-UC28-10 / FE-06 (falha de persistência) | service › CA-UC28-10; contrato › CA-UC28-10 | Coberto |
| CA-UC28-11 (*last write wins*) | E2E › CA-UC28-11 | Coberto (documenta sequência, não concorrência real; ADR-003) |
| CA-UC28-12 (aditividade) | contrato › CA-UC28-12; suítes UC01/UC03/UC26/UC27 sem alteração; `--uc26-readonly`, `--uc27-readonly` | Coberto |
| CA-UC28-13 (teste + `.http`) | Todos acima; `http-rest-client/events/uc28-alterar-evento/` | Coberto |
| RN-UC28-01 | entidade, contrato, E2E (CA-07) | Coberto |
| RN-UC28-02 | E2E › CA-UC28-01/02/04 | Coberto (ADR-002) |
| RN-UC28-03 (candidata) | entidade › CA-UC28-08/09 | Coberto; regra ainda a validar com a equipe |
| RN-UC28-04 | service › CA-UC28-06/09; E2E | Coberto (ADR-004) |
| RN-UC28-05 | CA-09 | Coberto |
| RN-UC28-06 (candidata) | E2E › CA-UC28-11 | Parcial: só sequência; concorrência real Não implementado (ADR-003) |
| `run-checks.sh` modo completo (alteração gravando no banco de desenvolvimento) | — | Aguardando evidência (exige autorização) |

Contagem: 18 Coberto, 1 Parcial, 1 Aguardando evidência.
