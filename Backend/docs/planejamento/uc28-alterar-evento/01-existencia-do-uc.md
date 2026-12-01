# UC28 — Verificação de existência

**Data:** 2026-12-01

| O que procurei | Onde | O que encontrei |
|---|---|---|
| `UC28`, `Alterar Evento`, `renomear`, `PUT/PATCH /events/:eventId` | `docs/` (exceto `docs/prompts/`), `src/`, `test/`, `http-rest-client/` | Nenhuma especificação |
| `@Put(`, `@Patch(':eventId')`, `rename(`, `update…(` | `src/modules/events`, `test` | Só `@Patch(':eventId/publish')` (UC03) |
| `InMemoryEventsRepository.save` | `repositories/in-memory-events.repository.ts` | `Map.set(eventId, clone)`: **substitui**, não duplica (Confirmado no código) |
| `TypeOrmEventsRepository.save` | `persistence/typeorm-events.repository.ts` | `ormRepository.save(...)` com chave primária `eventId`: **atualiza** a linha existente (Confirmado no código) |
| Issues/PRs | GitHub | Não verificado: `gh` não autenticado (Observação) |

**Decisão A — Não existe.** Especificação em `02-uc-alterar-evento.md`.

**Observação:** o `422` do cadastro é `UnprocessableEntityException` lançada no `EventsService` (acoplamento a HTTP preexistente). O UC28 não copia esse acoplamento: usa exceção de domínio traduzida no `EventsExceptionFilter`.
