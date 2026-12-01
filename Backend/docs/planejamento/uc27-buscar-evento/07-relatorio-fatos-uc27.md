# UC27 — Relatório de fatos

**Data:** 2026-12-01 · **Branch:** `feature/uc27-buscar-evento` (local)

| Verificação | Resultado |
|---|---|
| Linha de base (antes da mudança) | `pnpm build` ok; `pnpm lint` ok; `pnpm test` 9 arquivos/33 testes; `pnpm test:e2e` 3 arquivos/18 testes |
| RED | 13 falhas em service/adaptador/http-spec (`getEventById is not a function`, `findPublishedEventById is not a function`, `expected 200, got 404`) e 4 falhas no e2e |
| GREEN | `pnpm build` exit 0; `pnpm lint` exit 0; `pnpm test` 12 arquivos/47 testes; `pnpm test:e2e` 4 arquivos/23 testes |
| `bash -n run-checks.sh` | exit 0 |
| `run-checks.sh --uc27-readonly` (API `NODE_ENV=test`, porta 3027) | 4/4 ok |
| `run-checks.sh --uc26-readonly` (mesma API) | 15/15 ok |
| `pnpm test:integration` | Exit 0; 1 arquivo, 5 testes, no contêiner `arenaxviii-postgres-test` (variáveis `TEST_DB_*` passadas na linha de comando; sem `.env`) |
| Verificação containerizada | Não executada (Aguardando evidência) |

Commits: `637a494`, `d7eb230`, `49379c6`, `14ff2a2`. Nenhum push, Issue ou PR.
