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
| CA-UC04-06 | E2E › CA-UC04-01/02/06/11 (ciclo completo; `GET /events/:eventId` → **200** depois, decisão de 2026-12-01); PostgreSQL (`findPublishedEventById` → `in_organization`) | Coberto |
| CA-UC04-07 | Suítes anteriores sem alteração (exceto as que mudaram de propósito pela decisão de visibilidade); `--uc02/26/27/28-readonly` | Coberto |
| CA-UC04-08 | entidade › CA-UC04-08; contrato › CA-UC04-08; E2E › CA-UC04-08/09/10 | Coberto |
| CA-UC04-09 | entidade › CA-UC04-09 (−1, 10.555, NaN, ∞); contrato (422); E2E | Coberto |
| CA-UC04-10 | entidade › CA-UC04-10 (passado, igual a agora, depois do evento); contrato (422); E2E | Coberto |
| CA-UC04-11 | entidade › CA-UC04-01/11; service; contrato; E2E; PostgreSQL (colunas `ticketPrice`/`salesDeadline` relidas) | Coberto |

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
| 4 | Decidir se eventos `in_organization` devem continuar na consulta pública (UC26/UC27) | Feito: decidido "sim" em 2026-12-01 (commit `d843e28`) |
| 5 | Responder D01/D02 (ingressos × inscrições; preço, vagas, prazo) antes do UC05 | Feito: ingresso, com preço e prazo (Revisão 1, 2026-12-01) |
| 5a | Validar RN-UC04-03 (preço 0 permitido) e RN-UC04-04 (prazo futuro e ≤ data do evento) | Feito: confirmadas pela estudante em 2026-12-01 |
| 5b | Aplicar a migration `AddTicketSalesToEvents1796342400000` no banco de desenvolvimento | Feito em 2026-12-01, com autorização: `docker compose build api` + `docker compose run --rm --no-deps api pnpm migration:run:prod`; `migration:show:prod` com as duas marcadas; 2 eventos preexistentes preservados |
| 6 | Push e PRs na ordem UC27 → UC28 → UC02 → UC04 | Pendente (estudante) |

## Revisão 1 (2026-12-01) — fatos

| Verificação | Resultado |
|---|---|
| RED | 24 falhas em `pnpm test` (atributos `ticketPrice`/`salesDeadline` inexistentes, `startSales` sem dados) e 2 no E2E |
| GREEN | `pnpm build` e `pnpm lint` exit 0; `pnpm test` 140; `pnpm test:e2e` 36; `pnpm test:integration` 7 |
| Migration | `AddTicketSalesToEvents1796342400000` aplicada **somente** no banco de testes (`arenaxviii-postgres-test`); colunas `ticketPrice` e `salesDeadline` conferidas por `information_schema` |
| API `NODE_ENV=test` (porta 3006) | `--uc04-readonly` 4/4; `--uc02` 4/4; `--uc28` 5/5; `--uc27` 4/4; `--uc26` 15/15; manual: `{}` → 422 com `missingFields`, corpo válido → 200 com preço e prazo |

**Observação de ambiente (2026-12-01):** nesta máquina há um PostgreSQL nativo do Windows escutando em `0.0.0.0:5432`. Conexões do host em `localhost:5432` (por exemplo `pnpm migration:run`, `pnpm start:dev`) chegam a ele, não ao contêiner `arenaxviii-postgres`, e falham com `auth_failed`. Por isso a migration foi aplicada de dentro da rede do Docker. Para usar o banco do contêiner a partir do host, pare o serviço nativo ou mude a porta publicada do contêiner.

**Atualização (2026-12-01):** a estudante parou o serviço `postgresql-x64-17` e o deixou em início Manual. Com a porta 5432 livre, `pnpm migration:show` executado no host passou a alcançar o contêiner e listou as duas migrations como aplicadas.
