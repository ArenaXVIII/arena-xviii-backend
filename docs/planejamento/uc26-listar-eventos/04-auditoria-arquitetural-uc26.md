# UC26 — Auditoria arquitetural

**Data:** 2026-11-24\
**Escopo:** implementação local da listagem pública de Eventos e testes.\
**Resultado:** as fronteiras de camada aprovadas foram preservadas; nenhuma migration ou alteração à entidade foi necessária.

| Camada / garantia | Resultado | Evidência |
|---|---|---|
| Domínio | Conforme. `Event` e seu ciclo de vida não foram alterados. | `src/modules/events/entities/event.entity.ts` sem diff. |
| Porta do repositório | Conforme. `EventListingQuery` e `EventListingPage` usam tipos de domínio; sem dependência de TypeORM ou HTTP. `findEventById` e `save` foram preservados. | `src/modules/events/repositories/events.repository.interface.ts` |
| Serviço | Conforme. Aplica padrões de paginação e normaliza o filtro; retorna resultado da porta, sem DTO HTTP/ORM. | `src/modules/events/services/events.service.ts` |
| Adaptador em memória | Conforme. Replica elegibilidade, filtro, ordenação, paginação e detecção de inconsistência; retorna cópias. | `src/modules/events/repositories/in-memory-events.repository.ts` |
| Adaptador TypeORM | Conforme. Filtra por `published`, `deletedAt IS NULL` e nome; conta inconsistências antes da página; ordena por data e `eventId`. | `src/modules/events/persistence/typeorm-events.repository.ts`; teste PostgreSQL isolado. |
| Controller e HTTP | Conforme. A rota `GET /events` usa DTO de query e mapper explícito; não importa TypeORM. | `src/modules/events/events.controller.ts`, `dtos/list-events-query.dto.ts`, `mappers/list-events-response.mapper.ts` |
| Contrato de resposta | Conforme. Envelope contém `items`, `page`, `limit`, `total`; cada item contém somente os cinco campos aprovados e data ISO. | Testes HTTP e E2E. |
| Erros | Conforme na resposta HTTP: falha de leitura e inconsistência resultam em 500 genérico, sem página parcial. | Testes HTTP/E2E simulam as falhas; integração testa os nulos. |
| Persistência | Conforme. Foram reutilizadas as colunas existentes; nenhuma migration, índice ou mudança de schema foi criada. | `EventOrmEntity` e migrations sem diff; PostgreSQL de teste. |
| UC02 | Fora do escopo. As fixtures de teste criam eventos `published`; nenhum fluxo do UC02 foi implementado. | Testes isolados. |

## Ajuste de compatibilidade

O build revelou um segundo adaptador em memória legado, sem referências de uso no código pesquisado, que também implementava a porta. Para evitar uma implementação duplicada que divergisse da nova consulta, `events.repository.memory.ts` agora reexporta o adaptador canônico `in-memory-events.repository.ts`. O caminho de import legado permanece disponível.

## Ambiente e evidências

- E2E usa `NODE_ENV=test` e armazenamento em memória.
- Integração usa `TEST_DB_*`; a configuração verificada aponta ao serviço PostgreSQL de testes, distinto do banco de desenvolvimento. As novas fixtures de listagem são criadas dentro de transações revertidas.
- A aplicação local de validação foi iniciada com `NODE_ENV=test`, sem TypeORM, e encerrada após a checagem.
- O contêiner inicialmente ativo estava desatualizado (`GET /events` retornava 404). A imagem foi reconstruída do workspace atual; `pnpm build` no Dockerfile passou, somente o serviço `api` foi recriado e `GET /events` passou a retornar 200. Nenhuma migration estava pendente.
- Após autorização expressa, o modo normal e `--durability` foram executados: cada execução inseriu um evento de verificação em `planning`. A durabilidade reiniciou somente `api`; o contêiner PostgreSQL permaneceu saudável sem alteração do horário de início.
- A consulta real da listagem no banco de desenvolvimento retornou `total=0` antes e depois dos scripts. Não havia eventos publicados; os dois registros criados são `planning` e não foram alterados para publicação. Nenhum dado existente foi atualizado/excluído e UC02 não foi implementado.
- Não houve alteração de migrations ou operação no GitHub. O modo novo `--uc26-readonly` também foi executado contra API de teste isolada.
- O repositório não contém `method/`, `docs/uc/UC26/state.yaml` nem `project-profile.md`; os validadores específicos do método não estão disponíveis. A conferência de caminhos, testes e rastreabilidade foi manual.

## Observação de logging

O NestJS registra exceções técnicas no log do servidor durante os testes; a resposta HTTP foi verificada como genérica e sem o texto da exceção. O detalhe não é enviado ao cliente.
