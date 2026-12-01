# UC02 — Definir Planejamento do Evento (especificação implementada)

Complementa `docs/casos-de-uso.md`, seção 5.2, com o contrato HTTP e os critérios de aceite. Decisões em `00-referencia-e-decisoes.md`.

## Contrato

`PUT /events/:eventId/planning`

```json
{
  "date": "2026-11-24T18:00:00.000Z",
  "location": "Ginásio UTFPR Medianeira",
  "budget": 5000,
  "responsibles": ["Diretoria de Eventos"],
  "activities": ["Torneio de futsal"]
}
```

Resposta `200`: `{ "eventId", "status": "planned", "updatedAt", "message": "Planejamento do evento definido com sucesso." }`

| Situação | Resposta |
|---|---|
| `eventId` não UUID; `date` não ISO-8601; `budget` não numérico; `location` não string; `responsibles`/`activities` não array de strings | `400` (`ValidationPipe`) |
| Evento inexistente ou excluído (FA01) | `404` `{ statusCode: 404, message: "Event not found." }` |
| Estado diferente de `planning`/`rescheduled` (FA02) | `409` `{ statusCode: 409, message: "Event planning can only be defined for events in planning or rescheduled status." }` |
| Campos ausentes ou vazios (FA03) | `422` `{ statusCode: 422, message: "Event planning is missing information: …", missingFields: [...] }` |
| Orçamento inválido (RN-UC02-04) | `422` `{ statusCode: 422, message: "Event budget must be a valid monetary amount." }` |
| Remarcado com a mesma data (FA04) | `422` `{ statusCode: 422, message: "A rescheduled event requires a new date." }` |
| Falha de persistência (FE01) | `500` genérico |

## Critérios de aceite

| Código | Critério | Liga a |
|---|---|---|
| CA-UC02-01 | Evento `planning` com todos os dados válidos passa a `planned`, com os dados gravados (normalizados) e `updatedAt` atualizado | FP, RN-02 |
| CA-UC02-02 | Evento `rescheduled` com data nova passa a `planned` | RN-01, RN-03 |
| CA-UC02-03 | Evento em `planned`, `published` ou outro estado retorna `409` e nada é gravado | FA02, RN-01, RN-05 |
| CA-UC02-04 | Campos ausentes ou vazios retornam `422` com a lista `missingFields` e nada é gravado | FA03, RN-02, RN-05 |
| CA-UC02-05 | Orçamento negativo ou com mais de 2 casas retorna `422` e nada é gravado | RN-04, RN-05 |
| CA-UC02-06 | Evento `rescheduled` com a mesma data retorna `422` e nada é gravado | FA04, RN-03, RN-05 |
| CA-UC02-07 | Evento inexistente ou excluído retorna `404` | FA01 |
| CA-UC02-08 | Tipos inválidos e `eventId` não UUID retornam `400` sem chamar o Service | Validação |
| CA-UC02-09 | Falha de persistência retorna `500` genérico | FE01 |
| CA-UC02-10 | Depois do UC02, o UC03 consegue divulgar o evento (`PATCH …/publish` → `200`) e ele aparece em `GET /events` e `GET /events/:eventId` | Integração com UC03/UC26/UC27 |
| CA-UC02-11 | `POST /events`, `GET /events`, `GET /events/:eventId`, `PATCH /events/:eventId` e `PATCH …/publish` mantêm contrato | Aditividade |

## Fora do escopo

Planejamento parcial; vínculo de responsável com Associado (D02); histórico da data (D03); recusa de data passada (P3); UC08 (que leva a `rescheduled`).
