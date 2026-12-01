# UC02 — Relatório de fatos e roteiro de conclusão

**Data:** 2026-12-01 · **Branch:** `feature/uc02-definir-planejamento` (local, a partir de `feature/uc28-alterar-evento`)

## Fatos

| Verificação | Resultado |
|---|---|
| Linha de base (fim do UC28) | `pnpm test` 74; `pnpm test:e2e` 30; `pnpm test:integration` 6 |
| RED | 33 falhas (`event.definePlanning is not a function`; `PUT …/planning` respondendo `404`) e 3 no E2E; as classes de exceção foram criadas antes, para o RED falhar por comportamento |
| GREEN | `pnpm build` exit 0; `pnpm lint` exit 0; `pnpm test` 18 arquivos/107 testes; `pnpm test:e2e` 6 arquivos/33 testes; `pnpm test:integration` 7 testes |
| `bash -n run-checks.sh` | Exit 0 (LF, `100755`) |
| API `NODE_ENV=test` (porta 3002) | `--uc02-readonly` 4/4; `--uc28-readonly` 5/5; `--uc27-readonly` 4/4; `--uc26-readonly` 15/15; fluxo manual: `422` → `200 planned` → publicar `200` → `GET /events/:eventId` `200 published` |

## Auditoria

- `event.entity.ts` continua sem NestJS/TypeORM. `date`, `location`, `budget`, `responsibles` e `activities` passaram de `public readonly` a getters sobre estado privado (como `name` no UC28); toda leitura existente continua igual.
- Formato na borda (`400`, `DefinePlanningDto`), regras no domínio (`409`/`422`), tradução no `EventsExceptionFilter`. O Service não lança exceções HTTP.
- Sem migration: as colunas já existiam.
- `EventPlanningIncompleteException` (UC03) **não** foi reaproveitada: a mensagem dela fala em divulgação. Foi criada `EventPlanningMissingFieldsException`, com o mesmo formato de resposta (`missingFields`).

## Roteiro

| Passo | Ação | Situação |
|---|---|---|
| 1 | Decisões e especificação | Feito (`288938e`) |
| 2 | Implementação e testes | Feito (`4d9b442`) |
| 3 | Coleção `.http` e `run-checks.sh` | Feito (`31f2547`) |
| 4 | `run-checks.sh` completo no contêiner | Pendente (estudante): grava no banco de desenvolvimento |
| 5 | Validar com a equipe: P2 (orçamento), P3 (data passada aceita), D01 (só completo) | Pendente (estudante) |
| 6 | Atualizar o status do UC02 em `docs/casos-de-uso.md` (hoje "Rascunho") depois da validação | Pendente (estudante) |
| 7 | Push e PRs na ordem UC27 → UC28 → UC02 (cada branch contém a anterior) | Pendente (estudante) |
