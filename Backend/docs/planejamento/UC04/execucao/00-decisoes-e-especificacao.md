# UC04 — Iniciar Vendas/Inscrições: decisões e especificação implementada

**Data:** 2026-12-01 · **Branch:** `feature/uc04-iniciar-vendas` (local, a partir de `feature/uc02-definir-planejamento`)

## Fontes

Especificação: `docs/casos-de-uso.md`, seção 5.4 (Rascunho). Planejamento do Material 01 (Epic, Sub-Issues, H01–H04, D01–D02): `docs/planejamento/UC04/01-01` a `01-12`, não duplicado aqui. Existência: nenhuma rota ou método `startSales` em `src/` ou `test/`.

## Decisões (delegação de 2026-12-01)

| # | Tema | Decisão | Origem |
|---|---|---|---|
| H01 | Rota | `PATCH /events/:eventId/start-sales`, sem corpo | Material 01 |
| H02 | Códigos | FA01 → 404, FA02 → 409, FE01 → 500 | Material 01 |
| P1 | `eventId` inválido | `400` (`@IsUUID()`), como UC27/UC28/UC02 | Padrão do projeto |
| P2 | Evento excluído | `404`, igual ao inexistente | Padrão do projeto |
| P3 | Resposta | `200` `{ eventId, status: "in_organization", updatedAt, message: "Vendas/inscrições iniciadas com sucesso." }` | Padrão do UC03 |
| D01/D02 | Ingressos × inscrições; preço, vagas, prazo | Fora do escopo: a especificação não exige esses dados para iniciar | Dúvidas mantidas em aberto |

**Observação (resolvida em 2026-12-01):** a estudante decidiu que `in_organization` também é público; ver o registro de alteração em `uc26-listar-eventos/02` e `uc27-buscar-evento/02`. Texto original: pela decisão do UC26 (mantida no UC27), só eventos `published` aparecem em `GET /events` e `GET /events/:eventId`. Depois do UC04 o evento passa a `in_organization` e **sai da consulta pública**. Se a equipe quiser que eventos com vendas abertas continuem visíveis, isso é uma mudança do UC26/UC27.

## Contrato

| Situação | Resposta |
|---|---|
| Evento `published` | `200`, estado `in_organization` |
| `eventId` não UUID | `400` |
| Inexistente ou excluído (FA01) | `404` `{ statusCode: 404, message: "Event not found." }` |
| Estado diferente de `published` (FA02) | `409` `{ statusCode: 409, message: "Only published events can start sales or registrations." }` |
| Falha de persistência (FE01) | `500` genérico |

## Critérios de aceite

| Código | Critério | Liga a |
|---|---|---|
| CA-UC04-01 | Evento `published` passa a `in_organization`; `updatedAt` avança; demais atributos iguais | FP, RN-01 |
| CA-UC04-02 | Qualquer outro estado (inclusive `in_organization`) retorna `409` e nada é gravado | FA02, RN-01, RN-02 |
| CA-UC04-03 | Inexistente ou excluído retorna `404` | FA01 |
| CA-UC04-04 | `eventId` não UUID retorna `400` sem chamar o Service | P1 |
| CA-UC04-05 | Falha de persistência retorna `500` genérico | FE01 |
| CA-UC04-06 | Fluxo completo: cadastrar → planejar → divulgar → iniciar vendas; depois disso o evento continua em `GET /events/:eventId` (`200`, `in_organization`) (**alterado em 2026-12-01**) | Integração, Observação acima |
| CA-UC04-07 | Rotas anteriores inalteradas | Aditividade |
