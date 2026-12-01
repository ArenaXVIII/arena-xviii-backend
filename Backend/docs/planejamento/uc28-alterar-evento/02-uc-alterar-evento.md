# UC28 — Alterar Evento

**Estado:** Aprovado por delegação em 2026-12-01 (ver `00-uc-referencia.md`)
**Molde:** UC27 — Buscar Evento por Identificador; validação do nome do UC01

---

## 1. Identificação

| Campo | Valor |
|---|---|
| Código | UC28 |
| Nome | Alterar Evento |
| Sistema | ARENA XVIII |
| Módulo | Eventos |
| Tipo | Atualizar |
| Entidade | `Event` |
| Rota | `PATCH /events/:eventId` |

## 2. Objetivo

Permitir que a Diretoria corrija o **nome** de um evento existente, identificado pelo `eventId`, sem alterar nenhum outro dado.

## 3. Atores

| Ator | Observação |
|---|---|
| Diretoria | Ator provisório do catálogo. Sem autenticação, como a divulgação (UC03) |

## 4. Pré-condições

1. O evento existe e não está excluído logicamente.
2. O evento não está em `cancelled` nem `closed`.

## 5. Pós-condições

- **Sucesso:** `name` passa a ser o valor enviado, sem espaços externos; `updatedAt` é atualizado se o nome mudou; todos os outros atributos continuam iguais.
- **Falha:** nada é gravado; o evento permanece exatamente como estava.

## 6. Fluxo principal

1. A Diretoria envia `PATCH /events/:eventId` com `{ "name": "<novo nome>" }`.
2. O sistema valida que `eventId` é UUID e que `name` é string não vazia.
3. O sistema busca o evento pelo `eventId`, desconsiderando excluídos.
4. O sistema aplica a regra de estado e a validação do nome (sem espaços externos, não vazio).
5. O sistema grava o evento.
6. O sistema responde `200 OK` com `eventId`, `name`, `status`, `date` e `location`.

### Método

`PATCH` foi escolhido pela estudante como padrão de alteração do projeto (decisão de 2026-12-01). Como `name` é o único alterável, ele é **obrigatório** no corpo (corpo vazio → `400`). Se surgirem outros alteráveis, eles entram como opcionais.

### Contrato da resposta `200`

| Campo | Tipo | Observação |
|---|---|---|
| `eventId` | string UUID | — |
| `name` | string | Já com `trim()` |
| `status` | string do enum | Inalterado |
| `date` | string ISO-8601 ou `null` | `null` é legítimo em `planning`/`planned` |
| `location` | string ou `null` | Idem |

`budget`, `responsibles`, `activities`, `createdAt`, `updatedAt` e `deletedAt` não são retornados.

## 7. Fluxos alternativos e de exceção

| Código | Situação | Resposta | Grava? |
|---|---|---|---|
| FA-UC28-01 | Nome igual ao atual (após `trim`) | `200`, `updatedAt` inalterado | Não muda nada |
| FA-UC28-02 | Corpo traz atributos não alteráveis (`status`, `date`, `eventId`…) | Ignorados pelo `whitelist: true` | Só `name` |
| FE-UC28-01 | `eventId` não é UUID | `400` (`ValidationPipe`); Service não é chamado | Não |
| FE-UC28-02 | Evento inexistente ou excluído | `404` `{ statusCode: 404, message: "Event not found." }` | Não |
| FE-UC28-03 | `name` ausente, não string ou `""` | `400` (`ValidationPipe`) | Não |
| FE-UC28-04 | `name` só com espaços | `422` `{ statusCode: 422, message: "Event name is required and cannot be empty." }` | Não |
| FE-UC28-05 | Evento `cancelled` ou `closed` | `409` `{ statusCode: 409, message: "Event name cannot be changed in the current status." }` | Não |
| FE-UC28-06 | Falha ao ler ou gravar | `500` `{ statusCode: 500, message: "Internal server error" }` | Não (gravação de uma linha por chave primária) |

## 8. Regras de negócio

| Código | Regra | Situação |
|---|---|---|
| RN-UC28-01 | O nome é obrigatório; espaços externos são removidos e nome vazio é recusado | Confirmada (reaproveitada do UC01: `CreateEventDto` + `trim` → `422`) |
| RN-UC28-02 | Só `name` é alterável neste UC | Confirmada por delegação (ADR-002) |
| RN-UC28-03 | Evento `cancelled` ou `closed` não pode ter o nome alterado | Candidata (proposta P5; validar com a equipe) |
| RN-UC28-04 | Evento excluído logicamente é tratado como inexistente | Confirmada por delegação |
| RN-UC28-05 | Alteração recusada não grava nada | Confirmada |
| RN-UC28-06 | Em alterações simultâneas, vale a última gravação (*last write wins*) | Candidata (ADR-003) |

## 9. Validações e restrições

- `eventId`: UUID.
- `name`: string, não vazia, não só espaços.
- **Não definido:** tamanho máximo do nome (o cadastro também não tem); unicidade do nome. Fora do escopo até decisão.

## 10. Requisitos funcionais

| Código | Requisito |
|---|---|
| RF-UC28-01 | Expor `PATCH /events/:eventId` sem capturar `PATCH /events/:eventId/publish` |
| RF-UC28-02 | Alterar apenas `name`, com `trim()` |
| RF-UC28-03 | Responder `200` com exatamente os `CAMPOS` da seção 6 |
| RF-UC28-04 | Responder `400`, `404`, `409`, `422` e `500` conforme a seção 7 |
| RF-UC28-05 | Aditividade: `POST /events`, `GET /events`, `GET /events/:eventId` e `PATCH /events/:eventId/publish` mantêm contrato e testes |

## 11. Considerações arquiteturais

| # | Unidade | Arquivos |
|---|---|---|
| 1 | Domínio: `Event.rename(newName)` com exceções de domínio `EventNameRequiredException` e `EventNameChangeNotAllowedException`; `name` continua legível como `event.name` | `entities/event.entity.ts`, `common/exceptions/` |
| 2 | Repository: reaproveitar `findEventById` e `save` (sem operação nova; o filtro de `deletedAt` fica no Service) | — |
| 3 | Service: `renameEvent(eventId, name)` sem exceções HTTP | `services/events.service.ts` |
| 4 | HTTP: `EventIdParamsDto` (originalmente `UpdateEventParamsDto`, unificado no UC04) (`@IsUUID()`), `UpdateEventDto` (`@IsString()`, `@IsNotEmpty()`), `UpdateEventResponseDto`, `toUpdateEventResponse`, filtro traduz `422`/`409` | `events.controller.ts`, `dtos/`, `mappers/`, `events-exception.filter.ts` |
| 5 | Testes: domínio, service, contrato HTTP, E2E em memória, PostgreSQL | `src/**/*.spec.ts`, `test/` |
| 6 | Coleção `.http` e `run-checks.sh` | `http-rest-client/` |

Sem migration: nenhum atributo novo.

## 12. Critérios de aceite

| Código | Critério | Liga a |
|---|---|---|
| CA-UC28-01 | `PATCH /events/:eventId` com nome válido retorna `200` com exatamente os `CAMPOS`, `name` com `trim()`, e a releitura mostra o nome novo | RF-01, RF-02, RF-03, RN-01 |
| CA-UC28-02 | Após alterar, `date`, `location`, `budget`, `responsibles`, `activities`, `status` e `createdAt` continuam iguais; `updatedAt` avança | RF-02, RN-02 |
| CA-UC28-03 | Nome igual ao atual retorna `200` e não muda `updatedAt` | FA-01 |
| CA-UC28-04 | `status`, `date` e `eventId` no corpo são ignorados | FA-02, RN-02 |
| CA-UC28-05 | `eventId` não UUID retorna `400` sem chamar o Service | FE-01 |
| CA-UC28-06 | Evento inexistente ou excluído retorna `404` com o mesmo corpo | FE-02, RN-04 |
| CA-UC28-07 | `name` ausente, não string ou `""` retorna `400`; só espaços retorna `422` com a mensagem do cadastro | FE-03, FE-04, RN-01 |
| CA-UC28-08 | Evento `cancelled` ou `closed` retorna `409` | FE-05, RN-03 |
| CA-UC28-09 | Toda alteração recusada (CA-05 a CA-08) deixa o evento igual | RN-05 |
| CA-UC28-10 | Falha de persistência retorna `500` genérico | FE-06 |
| CA-UC28-11 | Duas alterações seguidas deixam o valor da última (documenta *last write wins*, não é concorrência real) | RN-06 |
| CA-UC28-12 | Rotas anteriores inalteradas; `PATCH /events/:eventId/publish` continua respondendo pelo UC03 | RF-05 |
| CA-UC28-13 | Cada CA tem teste automatizado e cenário `.http` quando possível | — |

## 13. Escopo

### Incluído
Alteração do nome de um evento não excluído e não encerrado/cancelado.

### Fora do escopo
UC02 e UC08 (data, local, orçamento, responsáveis, atividades; ADR-002); transições de estado; restauração de excluído (ADR-004); concorrência (ADR-003); validação de UUID no `PATCH …/publish` do UC03; autenticação; tamanho máximo e unicidade do nome.

## 14. Matriz de rastreabilidade

| Origem | CA |
|---|---|
| RF-01, RF-02, RF-03 | CA-01, CA-02 |
| RF-04 | CA-05 a CA-08, CA-10 |
| RF-05 | CA-12 |
| RN-01 | CA-01, CA-07 |
| RN-02 | CA-02, CA-04 |
| RN-03 | CA-08 |
| RN-04 | CA-06 |
| RN-05 | CA-09 |
| RN-06 | CA-11 |
| FA-01 / FA-02 | CA-03 / CA-04 |
| FE-01 a FE-06 | CA-05, CA-06, CA-07, CA-08, CA-10 |

## 15. Pendências e gate

- RN-UC28-03 (estados bloqueados) é candidata: validar com a equipe.
- Gate aprovado por delegação em 2026-12-01.
