# UC28 — Planejamento no GitHub (proposta)

**Situação:** Proposto. Nada criado no GitHub (versionamento só local; `gh` não autenticado).

## Epic

**`[UC28] Alterar Evento`**: `PATCH /events/:eventId` altera o nome conforme `02-uc-alterar-evento.md`. Labels propostas: `type:feature`, `module:events`, `uc:UC28`. Dependência de contexto: UC27 (releitura por `GET /events/:eventId`).

## Sub-Issues (uma por comportamento verificável)

| # | Título | CAs |
|---|---|---|
| 1 | [UC28] Alterar nome com sucesso e preservar demais atributos | CA-01 a CA-04, CA-11 |
| 2 | [UC28] Evento inexistente ou excluído → 404 | CA-06, CA-09 |
| 3 | [UC28] Nome inválido → 400/422 sem gravar | CA-07, CA-09 |
| 4 | [UC28] `eventId` inválido → 400 | CA-05 |
| 5 | [UC28] Estado não permitido → 409 sem gravar | CA-08, CA-09 |
| 6 | [UC28] Falha de persistência → 500 | CA-10 |
| 7 | [UC28] Coleção `.http` e `run-checks.sh` | CA-12, CA-13 |

Responsáveis: A definir. Estado inicial: `Backlog`.
