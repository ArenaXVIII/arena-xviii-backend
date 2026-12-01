# UC28 — Auditoria arquitetural

**Data:** 2026-12-01

| Verificação | Resultado | Evidência |
|---|---|---|
| `event.entity.ts` sem NestJS/TypeORM | Atende | Importa só `common/enum` e `common/exceptions` (classes que estendem `Error`) |
| `renameEvent` sem exceções HTTP, TypeORM ou DTO | Atende | Lança apenas `EventNotFoundException`; `EventNameRequiredException` e `EventNameChangeNotAllowedException` vêm do domínio |
| Tradução HTTP na fronteira | Atende | `EventsExceptionFilter`: `EventNameRequiredException` → `422`, `EventNameChangeNotAllowedException` → `409` |
| Controller sem TypeORM | Atende | — |
| `IEventsRepository` inalterado | Atende | Reaproveita `findEventById` e `save`; nenhuma operação nova |
| Mappers separados | Atende | `mappers/update-event-response.mapper.ts` × `persistence/event.mapper.ts` (inalterado) |
| Leitura `event.name` preservada | Atende | `name` virou getter sobre `_name` privado; mappers, testes e `Event.create` intactos (74 testes unitários e 30 E2E passam) |
| Migration | Não necessária | Nenhum atributo novo |
| Rota não captura `…/publish` | Atende | Teste CA-UC28-12 e verificação manual (`PATCH …/publish` → `409` do UC03) |

## Decisões de refatoração

- `Event.name` passou de `public readonly` para getter sobre campo privado: necessário para `rename()` sem expor escrita direta. Mudança mínima, sem alterar a assinatura do construtor.
- **Não refatorar** o `createEvent` (UC01), que lança `UnprocessableEntityException` no Service (**Observação**: acoplamento a HTTP preexistente). O UC28 tem a mesma mensagem de `422`, mas via exceção de domínio. Unificar os dois é refatoração do UC01, fora do escopo.

## Observações

- Ordem das validações no domínio: nome em branco (`422`) é verificado antes do estado (`409`).
- `PATCH /events/:eventId/publish` segue sem validação de UUID (fora do escopo, como no UC27).
