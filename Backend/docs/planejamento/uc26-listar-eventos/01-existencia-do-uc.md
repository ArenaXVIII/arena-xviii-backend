# UC26 — Verificação de existência e análise das propostas

**Data da verificação:** 2026-11-24\
**Decisão do prompt:** **Decisão A — Não existe especificação do caso de uso de listagem no estado consultado.**

> **Contexto temporal:** este diagnóstico registra o estado anterior à implementação. A Etapa 2 foi autorizada e concluída posteriormente em 2026-11-24; os achados abaixo descrevem o estado observado durante esta verificação.

## 1. Busca de existência

| O que procurei | Onde | O que encontrei |
|---|---|---|
| Especificação ou título de UC26/listar eventos | `docs/casos-de-uso.md`, `docs/planejamento/`, `docs/prompts/` e busca local por `UC26`, `listar eventos` e `GET /events` | O catálogo contém UC01–UC25 e nenhum caso de uso de listagem. Não encontrei documento ou planejamento do UC26 |
| Rota e operação de listagem | `src/modules/events/`, controllers, Services e repositórios | Não há `GET /events`, `findAll` ou método de listagem. O contrato de `IEventsRepository` contém somente `findEventById` e `save` |
| Rotas HTTP existentes | Controllers de Eventos e `AppController` | Eventos expõe `POST /events` e `PATCH /events/:eventId/publish`; `GET /` é o smoke/health da aplicação, não uma listagem |
| Issue de UC26/listagem | Busca somente leitura no GitHub por UC26, Listar Eventos e GET events | Não foi encontrada Issue correspondente. A busca retornou referências ao UC03 existente, incluindo #12, não uma especificação do UC26 |
| Pull Request de UC26/listagem | Busca somente leitura no GitHub | Nenhum PR correspondente encontrado |

A busca confirma a ausência de uma especificação documentada e de implementação de listagem. O resultado não transforma a proposta em funcionalidade existente; o UC26 é um novo caso confirmado pelo estudante para especificação.

## 2. Estado da implementação de Eventos

O módulo existente tem uma entidade `Event`, `EventsService`, controllers para cadastro e divulgação, contrato de repositório com busca individual e gravação, adaptadores em memória e TypeORM, e um mapper de persistência separado. Não existe DTO ou mapper HTTP para uma coleção de eventos.

| Componente | Evidência do estado atual | Consequência para o UC26 |
|---|---|---|
| Entidade de domínio `Event` | `eventId: string`, `name: string`, `date: Date \| null`, `location: string \| null`, `deletedAt: Date \| null`; estado consultado por `getStatus()` | Os cinco campos propostos existem, mas `date` e `location` são anuláveis no tipo |
| Estados | `EventStatus` inclui `published`, `in_organization`, `rescheduled`, `cancelled`, `held` e `closed`, entre outros | Decisão confirmada: somente o estado atual `published` é elegível; estados posteriores não aparecem |
| Regra de divulgação | RN01 exige data, local, orçamento, responsáveis e atividades definidos antes da transição para `published` | Quando RN01 é respeitada, `date` e `location` estão definidos para um evento publicado; a tabela, contudo, permite valores nulos e não possui constraint que garanta isso |
| Persistência | `EventOrmEntity` e migration contêm `date`, `location` e `deletedAt`; `date`, `location` e `deletedAt` são anuláveis | Não é necessário inventar atributos ou propor migration para esses campos |
| Repositório TypeORM | `findEventById` consulta por `eventId`; não há filtro `deletedAt IS NULL` nem consulta de coleção | A exclusão de removidos deverá ser implementada explicitamente na consulta nova, conforme a regra confirmada |
| Exclusão lógica | `deletedAt` existe no domínio, mapper, ORM e migration, mas não há operação de exclusão que o preencha | A proposta é compatível com o modelo de dados, mas ainda não existe comportamento de exclusão a reutilizar |
| Contratos HTTP atuais | POST e PATCH expõem `eventId` e `status`; não expõem hoje `date` ou `location` | A listagem exige um DTO e mapper HTTP próprios; não se deve retornar diretamente a entidade ou a entidade ORM |
| Validação HTTP | `ValidationPipe` global usa `whitelist: true` e `transform: true` | Pode validar parâmetros de consulta; o contrato de paginação e HTTP 400 para `page`/`limit` inválidos foram confirmados para o UC26, mas ainda não estão implementados |
| Testes e coleção | Testes atuais cobrem cadastro e divulgação; Material 13 cobre `POST /events`, `PATCH /events/:eventId/publish` e smoke `GET /` | As evidências do Material 13 validam UC03 e rotas existentes, não UC26 nem `GET /events` |

## 3. Conferência das propostas de requisito

| Proposta | Evidência e divergência | Decisão confirmada pelo estudante |
|---|---|---|
| Listagem pública de eventos divulgados | Não há regra de visibilidade pública no UC03, no catálogo ou no código. O módulo não contém guards/autenticação | Confirmado acesso anônimo, sem autenticação |
| Estados visíveis | UC04 move um evento de `published` para `in_organization`; há outros estados no ciclo de vida | Confirmado: somente estado atual `published`; a data passada não exclui o evento |
| `GET /events` | Rota inexistente; `GET /` é somente smoke/health | Confirmado como nova rota aditiva |
| Campos `eventId`, `name`, `status`, `date`, `location` | Todos existem no domínio/ORM. `eventId` e `status` aparecem nas respostas atuais; `date` e `location`, não. Estes últimos são anuláveis no armazenamento, mas RN01 exige ambos para publicar | Confirmados como os campos exatos de cada item; `date` serializada em ISO-8601 |
| Paginação padrão 20, máximo 100 | Não há convenção de paginação no módulo ou contrato atual | Confirmados `page=1`, `limit=20`, máximo 100, envelope `{ items, page, limit, total }`; `total` calculado após filtro e antes da página |
| Ordenação por data do evento | O campo `date` existe, mas o repositório não implementa ordenação | Confirmado `date` ascendente, desempate `eventId` ascendente |
| Filtro por nome | O domínio armazena nome e o cadastro normaliza espaços externos; não há busca de nome | Confirmada correspondência parcial, case-insensitive, com trim; termo vazio é ignorado |
| Lista vazia retorna HTTP 200 | Não há rota de listagem existente para comparar | Confirmado HTTP 200, `items: []`; página além do fim também é 200 |
| Excluir logicamente removidos | `deletedAt` existe na entidade e no banco, mas não há operação que o marque nem filtro de leitura atual | Confirmado: omitir todo evento com `deletedAt` não nulo |
| Parâmetros inválidos | `ValidationPipe` global usa `whitelist: true` e `transform: true`; não há DTO de consulta atual | Confirmado HTTP 400 para parâmetros de paginação inválidos |
| Falha ao consultar persistência | O filtro atual mapeia exceções de domínio e não define contrato de erro para a nova consulta | Confirmado HTTP 500 genérico, sem detalhes internos; nenhuma falha foi provocada |
| Inconsistência de dados | O schema permite `date` e `location` nulos embora a RN01 exija ambos para publicar | Confirmado: se um evento elegível para a listagem tiver qualquer um desses campos nulo, a operação retorna HTTP 500 genérico, sem detalhes internos |

### Observação sobre status HTTP

Os status `201`, `400` e `422` verificados nos Materiais 11 e 13 pertencem aos contratos de cadastro/divulgação do UC03. Eles não estabelecem o status de uma listagem. Para UC26, o estudante confirmou `200` para resultados e lista vazia, `400` para parâmetros de paginação inválidos e `500` genérico para falha de leitura ou inconsistência de dados (`date`/`location` nulo). Esses contratos ainda não estavam implementados no momento deste diagnóstico; foram implementados e verificados posteriormente na Etapa 2.

## 4. Limite de reaproveitamento

O UC03 é uma referência estrutural e arquitetural, não uma fonte de regras de listagem. São reaproveitáveis a entidade, o contrato do repositório, os dois adaptadores, a composição de providers, a separação dos mappers e os padrões de validação/teste. A consulta, filtros, ordenação, paginação, DTO da lista, rota e semântica de acesso são novos. Nenhuma migration é indicada pelos campos propostos; eventual índice só deve ser avaliado se surgir requisito de desempenho demonstrável.

## 5. Resultado

- **Decisão A — Não existe** especificação ou implementação de listagem para Eventos no estado consultado.
- **Proposta de trabalho:** criar a especificação UC26 — Listar Eventos, sem alterar a especificação UC03.
- **Gate na data do diagnóstico:** as decisões funcionais acima foram confirmadas e a especificação da Etapa 1 foi aprovada formalmente pelo estudante em 2026-11-24 às 15:22 (-03:00); naquele momento, a implementação ainda não havia começado e a Etapa 2 aguardava autorização. A autorização foi concedida posteriormente e a Etapa 2 foi concluída em 2026-11-24.
