# UC09 — Cancelar Evento: decisões e especificação implementada

**Data:** 2026-12-01 · **Branch:** `feature/uc09-cancelar-evento` (local, a partir de `feature/uc08-remarcar-evento`)

## Fontes

Especificação: `docs/casos-de-uso.md`, seção 5.9 (Rascunho). Planejamento do Material 01: `docs/planejamento/UC09/01-01` a `01-12` (não duplicado). Existência: nenhuma rota ou método `cancel` em `src/`/`test/`.

## Decisões (delegação de 2026-12-01)

| # | Tema | Decisão | Origem |
|---|---|---|---|
| H01 | Rota | `PATCH /events/:eventId/cancel` | Material 01 |
| H02 | Códigos | FA01 → 404, FA02 → 409, FA03 → 422, FE01 → 500 | Material 01 |
| D01 | Motivo | Um dos quatro da RN06: `budget` (falta de orçamento), `venue` (problema grave de local), `insufficient_sales` (vendas insuficientes), `supplier` (cancelamento de fornecedor/atração). Ausente ou outro valor → `422`; não string → `400` | RN06; mesmo formato do UC08 |
| D02 | Estados canceláveis | Só `in_organization` (ciclo de vida) | Dúvida resolvida por delegação |
| D03 | Inscrições e pagamentos | Ainda não existem; depois do UC05, evento cancelado recusa inscrições (o UC05 exige `in_organization`) | Observação |
| P1 | Registro | Atributo `cancellationReason` (enum `CancellationReason`), coluna nova com `CHECK` via migration `AddCancellationReasonToEvents` | Pós-condição |
| P2 | Estado final (RN-UC09-03) | Garantido por construção: nenhuma transição aceita `cancelled` como origem; o UC28 já bloqueia renomear | Verificado por teste |
| P3 | Resposta | `200` `{ eventId, status: "cancelled", cancellationReason, updatedAt, message: "Evento cancelado com sucesso." }` | Padrão |

`cancelled` não está em `PUBLIC_EVENT_STATUSES`: o evento cancelado sai da consulta pública.

## Contrato e critérios de aceite

| Código | Critério |
|---|---|
| CA-UC09-01 | Evento `in_organization` com motivo válido passa a `cancelled`, grava o motivo e avança `updatedAt` |
| CA-UC09-02 | Outros estados retornam `409` (`"Only events in organization can be cancelled."`) e nada é gravado |
| CA-UC09-03 | Motivo ausente ou inválido retorna `422` (`"Cancellation reason is required and must be budget, venue, insufficient_sales or supplier."`) e nada é gravado |
| CA-UC09-04 | Inexistente ou excluído retorna `404` |
| CA-UC09-05 | `eventId` não UUID ou motivo não string retornam `400` sem chamar o Service |
| CA-UC09-06 | Falha de persistência retorna `500` genérico |
| CA-UC09-07 | Evento cancelado não aceita nenhuma outra transição nem renomear (estado final) e sai da consulta pública |
| CA-UC09-08 | Rotas anteriores inalteradas |
