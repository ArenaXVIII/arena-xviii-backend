# UC08 — Remarcar Evento: decisões e especificação implementada

**Data:** 2026-12-01 · **Branch:** `feature/uc08-remarcar-evento` (local, a partir de `feature/uc04-iniciar-vendas`)

## Fontes

Especificação: `docs/casos-de-uso.md`, seção 5.8 (Rascunho). Planejamento do Material 01 (Epic, Sub-Issues, H01–H04, D01–D04): `docs/planejamento/UC08/01-01` a `01-12`, não duplicado aqui. Existência: nenhuma rota ou método `reschedule` em `src/` ou `test/`.

## Decisões (delegação de 2026-12-01)

| # | Tema | Decisão | Origem |
|---|---|---|---|
| H01 | Rota | `PATCH /events/:eventId/reschedule` | Material 01 |
| H02 | Códigos | FA01 → 404, FA02 → 409, FA03 → 422, FE01 → 500 | Material 01 |
| P1 | Corpo | `{ "reason": "weather" \| "venue" }`; `reason` não string → `400`; ausente ou outro valor → `422` (FA03) | RN03, RN-UC08-02 |
| P2 | Registro do motivo | Atributo novo `rescheduleReason` em `Event` (enum `RescheduleReason`), coluna nova via migration `AddRescheduleReasonToEvents` | Pós-condição "com o motivo registrado" |
| P3 | `eventId` inválido / excluído | `400` / `404`, padrão do projeto | Padrão |
| P4 | Resposta | `200` `{ eventId, status: "rescheduled", rescheduleReason, updatedAt, message: "Evento remarcado com sucesso." }` | Padrão do UC03/UC04 |
| D01 | Divulgado pode ser remarcado? | **Não**: só `in_organization`, como no ciclo de vida | Dúvida resolvida por delegação |
| D02 | Outros motivos? | **Não**: só clima e local (RN03) | Dúvida resolvida por delegação |
| D03 | Histórico da data anterior | Fora do escopo; a data atual permanece até o UC02 definir a nova | Mantida em aberto |
| D04 | Notificar inscritos | Fora do escopo (não há inscrições implementadas) | Mantida em aberto |

**Observação:** `rescheduled` não está em `PUBLIC_EVENT_STATUSES`, então o evento remarcado **sai** da consulta pública até ser planejado (UC02), divulgado (UC03) e ter as vendas reiniciadas (UC04). Mudar isso é decisão da estudante.

## Contrato

| Situação | Resposta |
|---|---|
| Evento `in_organization` com motivo válido | `200`, estado `rescheduled` |
| `eventId` não UUID; `reason` não string | `400` |
| Inexistente ou excluído | `404` |
| Estado diferente de `in_organization` | `409` `{ statusCode: 409, message: "Only events in organization can be rescheduled." }` |
| Motivo ausente ou diferente de `weather`/`venue` | `422` `{ statusCode: 422, message: "Reschedule reason is required and must be weather or venue." }` |
| Falha de persistência | `500` genérico |

## Critérios de aceite

| Código | Critério |
|---|---|
| CA-UC08-01 | Evento `in_organization` com `weather` ou `venue` passa a `rescheduled`, grava o motivo e avança `updatedAt`; demais atributos iguais |
| CA-UC08-02 | Outros estados (inclusive `published`) retornam `409` e nada é gravado |
| CA-UC08-03 | Motivo ausente ou inválido retorna `422` e nada é gravado |
| CA-UC08-04 | Inexistente ou excluído retorna `404` |
| CA-UC08-05 | `eventId` não UUID ou `reason` não string retornam `400` sem chamar o Service |
| CA-UC08-06 | Falha de persistência retorna `500` genérico |
| CA-UC08-07 | Ciclo completo: … → iniciar vendas → remarcar → UC02 com data nova → `planned` (UC02 recusa a mesma data) |
| CA-UC08-08 | Rotas anteriores inalteradas |
