# UC28 — Relatório de fatos

**Data:** 2026-12-01 · **Branch:** `feature/uc28-alterar-evento` (local, a partir de `feature/uc27-buscar-evento`)

| Verificação | Resultado |
|---|---|
| Linha de base (fim do UC27) | `pnpm test` 47; `pnpm test:e2e` 23; `pnpm test:integration` 5 |
| RED (1ª rodada) | Falha por módulo ausente das exceções; criadas só as duas classes de exceção para o RED falhar por comportamento |
| RED (2ª rodada) | 26 falhas: `event.rename is not a function`, rotas `PATCH` respondendo `404`; 7 falhas no E2E |
| GREEN | `pnpm build` exit 0; `pnpm lint` exit 0; `pnpm test` 15 arquivos/74 testes; `pnpm test:e2e` 5 arquivos/30 testes |
| `pnpm test:integration` | Exit 0; 1 arquivo/6 testes, contêiner `arenaxviii-postgres-test` |
| `bash -n run-checks.sh` | Exit 0; arquivo em LF e `100755` |
| API `NODE_ENV=test` (porta 3028) | `--uc28-readonly` 5/5; `--uc27-readonly` 4/4; `--uc26-readonly` 15/15; manual: `422` para nome em branco, `200` com `trim` e `status` preservado, `PATCH …/publish` ainda do UC03 (`409`) |
| `run-checks.sh` completo | Não executado (Aguardando evidência) |

Commits: `e26e6cd`, `8e0e395`, `80530b6` e o desta documentação. Nenhum push, Issue ou PR.
