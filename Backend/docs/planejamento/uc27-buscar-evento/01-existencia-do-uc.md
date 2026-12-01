# UC27 — Verificação de existência

**Data:** 2026-12-01

| O que procurei | Onde | O que encontrei |
|---|---|---|
| `UC27`, `Buscar Evento`, `GET /events/:eventId`, `getEventById`, `findPublishedEventById` | `docs/` (exceto `docs/prompts/`), `src/`, `test/`, `http-rest-client/` | Nenhuma ocorrência |
| `@Get(':eventId')` ou equivalente | `src/` | Nenhuma rota de busca por identificador |
| Issues/PRs "UC27" ou "Buscar Evento" | GitHub | Não verificado: `gh` não autenticado (Observação) |
| Rotas sob `/events/` testadas como `404` | `http-rest-client/` | `GET /events/rota-inexistente-uc26` em `containerizado/03-events-listar-eventos.http`, `events/uc26-listar-eventos/events-controller.http` e `run-checks.sh` (linha 180) |

Os únicos registros do UC27 estão no prompt `docs/prompts/casos-de-uso/uc27-buscar-evento/`, que é entrada do processo e não especificação.

**Decisão A — Não existe.** A especificação é criada em `02-uc-buscar-evento.md`.

**Observação:** a criação de `GET /events/:eventId` faz `GET /events/rota-inexistente-uc26` deixar de ser rota inexistente (passa a `400`, identificador não UUID). Tratado como mudança de contrato autorizada pelo CA-UC27-09.
