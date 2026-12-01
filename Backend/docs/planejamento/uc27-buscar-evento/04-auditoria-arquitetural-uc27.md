# UC27 — Auditoria arquitetural

**Data:** 2026-12-01

| Verificação | Resultado | Evidência |
|---|---|---|
| `event.entity.ts` sem imports de NestJS/TypeORM | Atende | `grep` sem ocorrências |
| `EventsService` sem TypeORM, persistência ou DTO HTTP | Atende | `getEventById` devolve a entidade `Event`; o DTO é montado no controller |
| Controller sem TypeORM | Atende | `grep` sem ocorrências em `events.controller.ts` |
| `IEventsRepository` sem tipos ORM | Atende | Assinatura `findPublishedEventById(eventId: string): Promise<Event \| null>` |
| Mappers separados (HTTP × persistência) | Atende | `mappers/get-event-response.mapper.ts` × `persistence/event.mapper.ts` (inalterado) |
| Mudança aditiva | Atende | `findEventById`, `save`, `listPublishedEvents` e `Event.create` intactos |
| Migration | Não necessária | Busca por chave primária |

## Decisões de refatoração

- **Não refatorar** a checagem de `date`/`location` duplicada entre `toListEventsResponse` e `toGetEventResponse`: cada mapper pertence a um contrato de UC diferente (P10), e unificar acoplaria os dois.
- **Exceção nova** `EventDataInconsistencyException` em vez de reutilizar `EventListingDataInconsistencyException`, cujo nome cita a listagem (P7). As duas resultam no mesmo `500` genérico.

## Observações

- `PATCH /events/:eventId/publish` continua sem validação de UUID (fora do escopo; ver seção 13 do `02-uc-buscar-evento.md`).
- **Problema corrigido nesta branch:** o `.gitattributes` da raiz ainda apontava para o caminho anterior à mudança para `Backend/`, e `run-checks.sh` tinha perdido o bit de execução (`100755` → `100644`) no PR #108. Corrigido no commit `14ff2a2`.
