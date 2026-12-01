# UC27 — Matriz de evidências

| CA | Teste automatizado | Cenário `.http` | Situação |
|---|---|---|---|
| CA-UC27-01 | `events-get.service.spec.ts` › CA-UC27-01; `events-get.http-spec.ts` › CA-UC27-01/08; `events-get.e2e-spec.ts` › CA-UC27-01/08/10; `in-memory-events-get.repository.spec.ts`; PostgreSQL › UC27 | `events/uc27-buscar-evento/*` (requer evento `published`) | Atendido (testes); API real: Aguardando evidência (sem evento `published` no banco) |
| CA-UC27-02 | service › CA-UC27-02/03/04; http-spec › CA-UC27-02; e2e › CA-UC27-02/03/04 | `04-events-buscar-evento.http`; `run-checks.sh --uc27-readonly` | Atendido |
| CA-UC27-03 | e2e › CA-UC27-02/03/04; adaptador em memória; PostgreSQL › UC27 | Comentado (requer fixture) | Atendido (testes) |
| CA-UC27-04 | e2e › CA-UC27-02/03/04; PostgreSQL › UC27; verificação manual na API em memória (evento `planning` → 404) | Comentado | Atendido |
| CA-UC27-05 | http-spec › CA-UC27-05/09 (Service não chamado); e2e › CA-UC27-05 | `04-events-buscar-evento.http`; `run-checks.sh --uc27-readonly` | Atendido |
| CA-UC27-06 | http-spec › CA-UC27-06 (date e location); e2e › CA-UC27-06 | Comentado | Atendido (testes) |
| CA-UC27-07 | service › CA-UC27-07; http-spec › CA-UC27-07 | Comentado | Atendido (testes) |
| CA-UC27-08 | http-spec › CA-UC27-01/08 (`internalNote`, `budget`, `responsibles`, `activities` ausentes); e2e › CA-UC27-01/08/10 | — | Atendido |
| CA-UC27-09 | http-spec › CA-UC27-09 e CA-UC27-05/09; e2e › rota aninhada 404; suítes existentes inalteradas | `run-checks.sh --uc26-readonly` e `--uc27-readonly` | Atendido |
| CA-UC27-10 | e2e › CA-UC27-01/08/10 (`status` e `updatedAt` inalterados) | — | Atendido |
| CA-UC27-11 | Todos acima | `events/uc27-buscar-evento/test-scenarios.http` | Atendido |

O teste PostgreSQL (`test/events.postgres.integration.test.ts` › "UC27: finds only published…") foi executado em 2026-12-01 contra o contêiner `arenaxviii-postgres-test` (porta 5434): `pnpm test:integration` com 1 arquivo e 5 testes, todos passando. Situação: **Atendido**.
