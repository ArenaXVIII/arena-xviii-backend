# UC27 — Buscar Evento por Identificador

**Estado:** Aprovado por delegação em 2026-12-01 (padrão UC26; ver `00-uc-referencia.md`)
**Molde:** UC26 — Listar Eventos

---


> **Alteração aprovada em 2026-12-01 (Luna Ribeiro):** a consulta pública passa a incluir eventos `in_organization` (vendas abertas, UC04), além de `published`. Implementada pela constante `PUBLIC_EVENT_STATUSES` (`src/common/enum/event-status.enum.ts`). Os nomes `listPublishedEvents`/`findPublishedEventById` foram preservados (regra de não renomear contratos existentes); "published" neles passa a significar "visível publicamente". Regras e critérios afetados estão marcados abaixo.

## 1. Identificação

| Campo | Valor |
|---|---|
| Código | UC27 |
| Nome | Buscar Evento por Identificador |
| Sistema | ARENA XVIII |
| Módulo | Eventos |
| Tipo | Consulta (somente leitura) |
| Entidade | `Event` |
| Rota | `GET /events/:eventId` |

## 2. Objetivo

Permitir que qualquer pessoa consulte os dados públicos de **um** evento divulgado a partir do seu identificador, sem alterar nenhum dado.

## 3. Atores

| Ator | Observação |
|---|---|
| Visitante (público) | Acesso sem autenticação, como no UC26. Autenticação e perfis estão fora do escopo do projeto neste momento |

## 4. Pré-condições

1. A API está em execução e a persistência está acessível.
2. O cliente conhece o `eventId` (por exemplo, obtido pelo UC26).

## 5. Pós-condições

- **Sucesso:** a resposta contém exatamente os campos públicos do evento; nenhum dado é alterado.
- **Falha:** a resposta informa o motivo (`400`, `404` ou `500`) sem detalhes internos; nenhum dado é alterado.

## 6. Fluxo principal

1. O cliente envia `GET /events/:eventId`.
2. O sistema valida que `eventId` é um UUID.
3. O sistema busca o evento com esse identificador, em estado `published` e não excluído logicamente.
4. O sistema verifica que o evento tem `date` e `location` preenchidos.
5. O sistema responde `200 OK` com o evento.

### Contrato da resposta `200`

| Campo | Tipo | Retornado? | Justificativa |
|---|---|---|---|
| `eventId` | string (UUID) | Sim | Identificador público, já exposto no UC01/UC03/UC26 |
| `name` | string | Sim | Dado público, já exposto no UC26 |
| `status` | string do enum `EventStatus` | Sim | Sempre `published` nesta busca; mantido por coerência com o item do UC26 |
| `date` | string ISO-8601 | Sim | Dado público obrigatório para divulgação (RN01) |
| `location` | string | Sim | Dado público obrigatório para divulgação (RN01) |
| `budget` | number | Não | Dado interno financeiro |
| `responsibles` | string[] | Não | Dado interno de organização |
| `activities` | string[] | Não | Não exposto no UC26; exige decisão própria |
| `createdAt`, `updatedAt`, `deletedAt` | datas | Não | Metadados internos |

## 7. Fluxos alternativos e de exceção

| Código | Situação | Resposta |
|---|---|---|
| FA-UC27-01 | Não há evento com o `eventId` | `404` `{ statusCode: 404, message: "Event not found." }` |
| FA-UC27-02 | Evento excluído logicamente (`deletedAt` preenchido) | `404`, mesmo corpo do FA-UC27-01 |
| FA-UC27-03 | Evento existe em estado diferente de `published` | `404`, mesmo corpo do FA-UC27-01 |
| FE-UC27-01 | `eventId` não é UUID | `400` no formato do `ValidationPipe`; o Service não é chamado |
| FE-UC27-02 | Falha ao consultar a persistência | `500` `{ statusCode: 500, message: "Internal server error" }` |
| FE-UC27-03 | Evento `published` com `date` ou `location` nulo | `500` genérico, mesmo corpo do FE-UC27-02 |

## 8. Regras de negócio

| Código | Regra | Situação |
|---|---|---|
| RN-UC27-01 | Só eventos em estado `published` ou `in_organization` são visíveis na busca pública | Confirmada (herdada do UC26; **alterada em 2026-12-01**) |
| RN-UC27-02 | Eventos excluídos logicamente não são visíveis | Confirmada (herdada do UC26) |
| RN-UC27-03 | Inexistente, excluído e não visível são indistinguíveis para o cliente | Confirmada por delegação |
| RN-UC27-04 | Evento divulgado sem `date` ou `location` é inconsistência de dados (RN01) e gera erro genérico | Confirmada (herdada da RN-UC26-12) |
| RN-UC27-05 | A busca não altera dados | Confirmada |

## 9. Validações e restrições

- `eventId` deve ser UUID (qualquer versão).
- Não há parâmetros de consulta; parâmetros extras são ignorados.
- **Não definido:** busca administrativa (qualquer estado) e cache. Fora do escopo.

## 10. Requisitos funcionais

| Código | Requisito |
|---|---|
| RF-UC27-01 | Expor `GET /events/:eventId` |
| RF-UC27-02 | Responder `200` com exatamente os campos da tabela da seção 6 |
| RF-UC27-03 | Responder `404` com corpo único para FA-UC27-01 a 03 |
| RF-UC27-04 | Validar `eventId` como UUID e responder `400` sem chamar o Service |
| RF-UC27-05 | Responder `500` genérico para FE-UC27-02 e FE-UC27-03 |
| RF-UC27-06 | Aditividade: `POST /events`, `PATCH /events/:eventId/publish` e `GET /events` mantêm contrato e testes, exceto a mudança da CA-UC27-09 |

## 11. Considerações arquiteturais

| # | Unidade | Arquivos |
|---|---|---|
| 1 | Contrato do Repository: `findPublishedEventById(eventId)` | `repositories/events.repository.interface.ts` |
| 2 | Adaptador em memória | `repositories/in-memory-events.repository.ts` |
| 3 | Adaptador TypeORM (sem migration; busca por chave primária) | `persistence/typeorm-events.repository.ts` |
| 4 | Service: `getEventById(eventId)` lança `EventNotFoundException` | `services/events.service.ts` |
| 5 | HTTP: `EventIdParamsDto` (originalmente `GetEventParamsDto`, unificado no UC04) (`@IsUUID()`), `GetEventResponseDto`, `toGetEventResponse` (lança `EventDataInconsistencyException`) | `events.controller.ts`, `dtos/`, `mappers/`, `exceptions/` |
| 6 | Testes: service, adaptadores, contrato HTTP, E2E em memória, integração PostgreSQL | `src/**/*.spec.ts`, `test/` |
| 7 | Coleção REST Client e `run-checks.sh` | `http-rest-client/` |

`findEventById` **não** é alterado: o UC03 depende dele para achar eventos em `planned`.

## 12. Critérios de aceite

| Código | Critério | Liga a |
|---|---|---|
| CA-UC27-01 | Dado um evento `published` não excluído, `GET /events/:eventId` retorna `200` com exatamente `eventId`, `name`, `status`, `date` (ISO-8601) e `location` | RF-01, RF-02, RN-01 |
| CA-UC27-02 | UUID sem evento retorna `404` `{ statusCode: 404, message: "Event not found." }` | RF-03, FA-01 |
| CA-UC27-03 | Evento excluído logicamente retorna `404` com o mesmo corpo | RF-03, RN-02, FA-02 |
| CA-UC27-04 | Evento em `planning`, `planned` ou outro estado fora de `published`/`in_organization` retorna `404` com o mesmo corpo (**alterado em 2026-12-01**) | RF-03, RN-01, RN-03, FA-03 |
| CA-UC27-05 | `eventId` não UUID retorna `400` e o Service não é chamado | RF-04, FE-01 |
| CA-UC27-06 | Evento `published` com `date` ou `location` nulo retorna `500` genérico | RF-05, RN-04, FE-03 |
| CA-UC27-07 | Falha da persistência retorna `500` genérico, sem detalhes | RF-05, FE-02 |
| CA-UC27-08 | Campos internos (`budget`, `responsibles`, `activities`, metadados) não aparecem na resposta | RF-02 |
| CA-UC27-09 | `POST /events`, `PATCH /events/:eventId/publish` e `GET /events` mantêm o contrato; `GET /events/rota-inexistente-uc26` passa de `404` a `400` e a prova de rota inexistente usa outra URL | RF-06 |
| CA-UC27-10 | A busca não altera o evento (`updatedAt` e `status` inalterados) | RN-05 |
| CA-UC27-11 | Cada CA tem teste automatizado e, quando possível sem gravar dados, cenário `.http` | — |

## 13. Escopo

### Incluído
Busca pública por identificador de evento divulgado, com os cinco campos do UC26.

### Fora do escopo
Busca administrativa em qualquer estado; busca por nome (UC26); UC02; autenticação; validação de UUID no `PATCH` do UC03 (Observação: hoje `PATCH /events/abc/publish` chega ao banco e gera `500`); novos atributos.

## 14. Matriz de rastreabilidade

| Origem | CA |
|---|---|
| RF-UC27-01, RF-UC27-02 | CA-01, CA-08 |
| RF-UC27-03, FA-01, FA-02, FA-03 | CA-02, CA-03, CA-04 |
| RF-UC27-04, FE-01 | CA-05 |
| RF-UC27-05, FE-02, FE-03 | CA-06, CA-07 |
| RF-UC27-06 | CA-09 |
| RN-UC27-01 | CA-01, CA-04 |
| RN-UC27-02 | CA-03 |
| RN-UC27-03 | CA-02 a CA-04 |
| RN-UC27-04 | CA-06 |
| RN-UC27-05 | CA-10 |

## 15. Pendências e gate

Nenhuma pergunta crítica aberta. Gate aprovado por delegação em 2026-12-01 (padrão UC26).
