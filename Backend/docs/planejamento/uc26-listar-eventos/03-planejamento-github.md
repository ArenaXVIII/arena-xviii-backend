# UC26 — Proposta de planejamento das Issues

**Estado:** especificação aprovada formalmente; esta proposta continua documental e não publicada no GitHub. A Etapa 2 foi autorizada e concluída localmente em 2026-11-24.\
**Pré-condição:** aprovação da especificação `02-uc-listar-eventos.md` satisfeita em 2026-11-24 às 15:22 (-03:00).\
**Restrições:** nenhum Epic, Sub-Issue, label ou Project foi criado/alterado; números reais ainda não existem.

## 1. Issue principal (Epic) — texto proposto

**Título:** `[UC26] Listar Eventos`

### Objetivo

Implementar a consulta pública e somente leitura de eventos em estado atual `published`, conforme a especificação aprovada do UC26.

### Contexto e escopo

O módulo Eventos já possui a entidade `Event`, os adaptadores em memória e TypeORM e as rotas de cadastro e divulgação. O caso de uso acrescentará uma consulta paginada em `GET /events`, sem alterar os contratos existentes, o ciclo de vida do evento ou o schema atual.

A listagem deve excluir eventos com `deletedAt` não nulo, incluir eventos com data passada enquanto permanecerem em `published`, filtrar opcionalmente por nome, ordenar por data crescente e `eventId` crescente, e retornar exatamente os campos aprovados por item.

### Referência

- Especificação: `docs/planejamento/uc26-listar-eventos/02-uc-listar-eventos.md`.
- Referência estrutural: UC03, `docs/casos-de-uso.md`, seção 5.3.
- Estado técnico: `docs/planejamento/uc26-listar-eventos/01-existencia-do-uc.md`.

### Requisitos contemplados

RF-UC26-01 a RF-UC26-12 e RN-UC26-01 a RN-UC26-12 da especificação.

### Sub-Issues propostas

- [ ] SUB-01 — Definir o contrato de consulta paginada no Repository
- [ ] SUB-02 — Implementar consulta de eventos no adaptador TypeORM
- [ ] SUB-03 — Implementar semântica equivalente no adaptador em memória
- [ ] SUB-04 — Implementar o serviço de aplicação de listagem
- [ ] SUB-05 — Expor `GET /events` com DTOs e mapper de resposta
- [ ] SUB-06 — Verificar o fluxo integrado do UC26
- [ ] SUB-07 — Documentar o contrato e ampliar a coleção REST Client

### Critérios gerais de aceite

- [ ] Todos os CA-UC26-01 a CA-UC26-14 têm teste/evidência correspondente.
- [ ] Os resultados incluem somente eventos elegíveis e usam a ordem e os filtros especificados.
- [ ] As respostas contêm os metadados e somente os campos públicos aprovados.
- [ ] Os contratos preexistentes de `POST /events` e `PATCH /events/:eventId/publish` permanecem inalterados.
- [ ] Testes PostgreSQL usam somente o banco isolado de testes; nenhum teste é executado contra o banco de desenvolvimento.
- [ ] Coleção e checagens futuras são adicionadas sem apagar ou reescrever sem autorização os arquivos existentes do Material 13.
- [ ] O estudante autoriza separadamente publicação/execução que ultrapasse a documentação local.

### Dependências e bloqueios

- **Dependência obrigatória externa:** aprovação da especificação UC26, satisfeita em 2026-11-24 às 15:22 (-03:00). A autorização para implementar e para publicar Issues permanece pendente e é independente desta aprovação.
- **Dependência contextual:** UC02 — Definir Planejamento do Evento é o caminho de negócio previsto para preencher os dados e levar o evento a `planned`, antes da divulgação. UC02 não está implementado no código atual, mas sua implementação não é pré-requisito para desenvolver ou testar o GET: os cenários do UC26 devem preparar eventos `published` em ambiente de testes isolado. UC02 não integra o escopo do UC26.
- Não é necessária migration para os atributos propostos. Índices não fazem parte do escopo sem evidência de desempenho.
- Responsáveis, revisores, prioridades finais, labels existentes e GitHub Project atual: não confirmados; manter como `A definir` ou proposta.

## 2. Sub-Issues propostas

As atividades incluem seus próprios testes. RED/GREEN/REFACTOR não são separados em Issues distintas.

### SUB-01 — Definir o contrato de consulta paginada no Repository

- **Objetivo:** acrescentar à porta de eventos uma operação tipada de consulta, sem alterar `findEventById` ou `save`.
- **Escopo:** definir os critérios tipados de estado, `deletedAt`, nome, ordenação e paginação e a forma de retorno com itens e total; representar falha se qualquer registro correspondente aos filtros tiver `date` ou `location` nulo antes da paginação; não expor tipos TypeORM.
- **Origem:** RF-UC26-02, RF-UC26-05 a RF-UC26-08, RF-UC26-11; RN-UC26-02 a RN-UC26-09, RN-UC26-12.
- **Critério:** a interface expressa todos os filtros e metadados necessários em tipos de aplicação/domínio, sem importar ORM ou HTTP.
- **Dependências obrigatórias:** nenhuma.
- **Labels sugeridas:** `module:eventos`, `uc:UC26`, `type:feature`, `layer:application`.
- **Responsável / revisor:** A definir.
- **Estado inicial sugerido:** Backlog.

### SUB-02 — Implementar consulta de eventos no adaptador TypeORM

- **Objetivo:** fornecer a consulta PostgreSQL de acordo com o contrato da SUB-01.
- **Escopo:** filtrar estado atual `published`, `deletedAt IS NULL` e nome parcial case-insensitive; ordenar por `date ASC, eventId ASC`; paginar e calcular `total`.
- **Origem:** RF-UC26-02 a RF-UC26-08, RF-UC26-11; FE-UC26-02 e FE-UC26-03.
- **Critério:** testes de integração demonstram filtros, ordem, total, paginação e que qualquer registro correspondente aos filtros, mesmo fora da página solicitada, com `date` ou `location` nulo causa falha genérica; usar o banco PostgreSQL isolado de testes, sem uso do banco de desenvolvimento, e não retornar dados parciais em caso de falha.
- **Dependências obrigatórias:** SUB-01.
- **Execução paralela:** pode ocorrer em paralelo com SUB-03 após a estabilização do contrato.
- **Labels sugeridas:** `module:eventos`, `uc:UC26`, `type:feature`, `layer:infra`.
- **Responsável / revisor:** A definir.
- **Estado inicial sugerido:** Backlog.

### SUB-03 — Implementar semântica equivalente no adaptador em memória

- **Objetivo:** manter o adaptador de teste compatível com a operação de consulta.
- **Escopo:** suportar os mesmos filtros, ordenação, paginação e total, e sinalizar a inconsistência de qualquer registro correspondente com `date` ou `location` nulo antes da paginação; sem alterar o comportamento de cadastro/divulgação existente.
- **Origem:** RF-UC26-02 a RF-UC26-08, RF-UC26-11.
- **Critério:** testes do adaptador comprovam paridade semântica com os critérios confirmados, incluindo estado, exclusão lógica, desempate, filtros e a falha para dados nulos correspondentes.
- **Dependências obrigatórias:** SUB-01.
- **Execução paralela:** pode ocorrer em paralelo com SUB-02 após a estabilização do contrato.
- **Labels sugeridas:** `module:eventos`, `uc:UC26`, `type:feature`, `layer:infra`.
- **Responsável / revisor:** A definir.
- **Estado inicial sugerido:** Backlog.

### SUB-04 — Implementar o serviço de aplicação de listagem

- **Objetivo:** orquestrar a consulta sem acoplar a aplicação a HTTP ou TypeORM.
- **Escopo:** definir a operação de aplicação para chamar o Repository com os critérios normalizados e propagar falhas sem expor detalhes internos; adicionar testes unitários.
- **Origem:** RF-UC26-02 a RF-UC26-12; FE-UC26-02 e FE-UC26-03.
- **Critério:** testes cobrem filtros, paginação, resultado vazio, propagação de falha técnica, inconsistência de dados e ausência de mutações; não há dependência de implementação ORM.
- **Dependências obrigatórias:** SUB-01.
- **Execução paralela:** pode ocorrer em paralelo com SUB-02 e SUB-03, usando Repository de teste.
- **Labels sugeridas:** `module:eventos`, `uc:UC26`, `type:feature`, `layer:application`.
- **Responsável / revisor:** A definir.
- **Estado inicial sugerido:** Backlog.

### SUB-05 — Expor `GET /events` com DTOs e mapper de resposta

- **Objetivo:** expor o novo caso de uso sem alterar as rotas atuais.
- **Escopo:** criar DTO de consulta com validação, DTO paginado, mapper HTTP fechado e rota GET no módulo/controller; mapear query inválida para 400 e falha técnica para 500 genérico.
- **Origem:** RF-UC26-01, RF-UC26-04 a RF-UC26-12; FE-UC26-01 a FE-UC26-03.
- **Critério:** testes HTTP verificam acesso anônimo, contrato exato, validação, coleção vazia, falha de leitura e resposta genérica para `date`/`location` nulos; `POST` e `PATCH` permanecem compatíveis.
- **Dependências obrigatórias:** SUB-02, SUB-03 e SUB-04.
- **Labels sugeridas:** `module:eventos`, `uc:UC26`, `type:feature`, `layer:api`.
- **Responsável / revisor:** A definir.
- **Estado inicial sugerido:** Backlog.

### SUB-06 — Verificar o fluxo integrado do UC26

- **Objetivo:** verificar rota, serviço e adaptador em conjunto.
- **Escopo:** testes integrados/E2E do GET com providers reais do módulo e repositório em memória sob `NODE_ENV=test`. Preparar fixtures controladas e isoladas, incluindo eventos `published` elegíveis, estados não elegíveis, registros removidos logicamente e eventos com `date` ou `location` nulo; cobrir filtros, paginação, campos e não mutação. A cobertura SQL permanece na SUB-02 com PostgreSQL isolado.
- **Origem:** CA-UC26-01 a CA-UC26-14.
- **Critério:** a suíte atravessa o módulo sem mock de Service/Repository, comprova os comportamentos definidos e usa apenas fixtures/repositório de teste, sem conexão com o banco de desenvolvimento.
- **Dependências obrigatórias:** SUB-03, SUB-04 e SUB-05.
- **Labels sugeridas:** `module:eventos`, `uc:UC26`, `type:test`, `layer:api`.
- **Responsável / revisor:** A definir.
- **Estado inicial sugerido:** Backlog.

### SUB-07 — Documentar o contrato e ampliar a coleção REST Client

- **Objetivo:** manter documentação de API e verificações operacionais coerentes com o UC26 aprovado.
- **Escopo:** documentar query, envelope, campos, filtros, ordenação, status e erros; acrescentar novos cenários `.http` na subpasta do UC26 e checagens aditivas ao material de operação.
- **Origem:** RF-UC26-01 a RF-UC26-12; CA-UC26-01 a CA-UC26-14.
- **Critério:** exemplos documentados correspondem ao contrato verificado; arquivos existentes do Material 13 são preservados e qualquer alteração futura necessária é revisada antes de aplicação.
- **Dependências obrigatórias:** SUB-05 para contrato; SUB-06 para conclusão com evidência.
- **Labels sugeridas:** `module:eventos`, `uc:UC26`, `type:documentation`.
- **Responsável / revisor:** A definir.
- **Estado inicial sugerido:** Backlog.

## 3. Matriz de rastreabilidade e distribuição

| Sub-Issue | Requisitos / critérios principais | Dependências obrigatórias | Dependências contextuais | Paralelismo |
|---|---|---|---|---|
| SUB-01 | Contrato de consulta; RF-UC26-02, RF-UC26-05 a RF-UC26-08, RF-UC26-11 | — | UC02 não bloqueia o contrato | Base |
| SUB-02 | TypeORM; RF-UC26-02 a RF-UC26-08, RF-UC26-11, CA-UC26-02 a CA-UC26-08, CA-UC26-10 e CA-UC26-14 | SUB-01 | UC02 não bloqueia os testes; fixtures isoladas fornecem os eventos | Paralela com SUB-03 e SUB-04 |
| SUB-03 | Adaptador em memória; RF-UC26-02 a RF-UC26-08, RF-UC26-11, CA-UC26-02 a CA-UC26-08, CA-UC26-10 e CA-UC26-14 | SUB-01 | UC02 não bloqueia; usar dados preparados em memória | Paralela com SUB-02 e SUB-04 |
| SUB-04 | Serviço; RF-UC26-02 a RF-UC26-12, CA-UC26-02 a CA-UC26-14 | SUB-01 | UC02 não bloqueia a operação de aplicação | Paralela com SUB-02 e SUB-03 |
| SUB-05 | Controller, DTO e mapper HTTP; RF-UC26-01, RF-UC26-04 a RF-UC26-12, FE-UC26-01 a FE-UC26-03 | SUB-02, SUB-03, SUB-04 | UC02 não bloqueia o endpoint; afeta a jornada de negócio completa | Depois dos contratos e implementações |
| SUB-06 | Integração/E2E; CA-UC26-01 a CA-UC26-14 | SUB-03, SUB-04, SUB-05 | UC02 é contextual, não requisito do teste; preparar fixtures `published` no ambiente isolado | Após endpoint integrado |
| SUB-07 | Documentação e coleção; RF-UC26-01 a RF-UC26-12, CA-UC26-01 a CA-UC26-14 | SUB-05; fechamento após SUB-06 | UC02 não bloqueia a documentação do GET | Redação pode iniciar após contrato; concluir após evidências |

Não há Issue para migration, alteração da entidade ou TDD RED/GREEN separado: o schema já contém os atributos e essas tarefas não têm origem adicional no UC aprovado.

## 4. Labels sugeridas

As labels abaixo seguem a nomenclatura dos artefatos de planejamento do ARENA XVIII. Sua existência atual no GitHub não foi verificada; não serão criadas nesta etapa.

| Label proposta | Uso previsto | Observação |
|---|---|---|
| `type:epic` | Issue principal | Padrão local de planejamento |
| `module:eventos` | Epic e todas as Sub-Issues | Padrão local de módulo |
| `uc:UC26` | Epic e todas as Sub-Issues | Nova label proposta; existência não verificada |
| `type:feature` | SUB-01 a SUB-05 | Implementação funcional |
| `type:test` | SUB-06 | Entregável principal de integração/E2E |
| `type:documentation` | SUB-07 | Contrato e coleção |
| `layer:application` | SUB-01 e SUB-04 | Porta e serviço |
| `layer:infra` | SUB-02 e SUB-03 | Adaptadores |
| `layer:api` | SUB-05 e SUB-06 | HTTP e validação integrada |
| `priority:medium` | Epic e tarefas inicialmente | Proposta provisória; prioridade final deve ser confirmada pela equipe |

`layer:domain` não é proposto porque não há mudança necessária na entidade ou nas regras atuais do domínio.

## 5. Dependências, responsáveis e estados

- **Dependência obrigatória externa:** aprovação da especificação, satisfeita em 2026-11-24 às 15:22 (-03:00), e autorização para iniciar a implementação, concedida posteriormente. A Etapa 2 foi concluída localmente em 2026-11-24. A autorização para publicar Issues permanece pendente. O módulo existente fornece a entidade e a persistência-base. Não é necessário aguardar UC04 para definir a elegibilidade: a regra confirmada usa somente o estado atual `published`.
- **Dependências obrigatórias internas:** SUB-01 desbloqueia SUB-02, SUB-03 e SUB-04; essas tarefas são paralelizáveis. SUB-05 depende delas; SUB-06 depende do fluxo integrado; SUB-07 encerra após contrato e evidências.
- **Dependência contextual:** UC02 — Definir Planejamento do Evento — é o caminho de negócio previsto para preencher os campos e levar o evento a `planned` antes de UC03. A API atual não implementa esse fluxo; UC02 não será implementado como parte do UC26. Para validar o UC26, os testes prepararão dados `published` no repositório/banco isolado de testes.
- **Responsável e revisor:** `A definir` em todas as Issues; nomes ou usuários não foram atribuídos a UC26.
- **Estado inicial recomendado:** `Backlog` para Epic e todas as Sub-Issues. Embora a especificação esteja aprovada, a Definition of Ready, os responsáveis e a revisão humana ainda não estão definidos.
- **Project:** se a equipe usar o board metodológico existente, preservar exatamente `Backlog`, `Ready`, `In Progress`, `In Review`, `Done`. O estado e a configuração atuais do Project não foram verificados; nenhuma mudança foi feita.
- **Versionamento:** os artefatos estão staged para revisão; commit e push não foram realizados e permanecem sujeitos à autorização do estudante.

## 6. Roteiro documental para publicação futura

Somente depois da aprovação da especificação e de autorização expressa para publicar:

1. Revisar os títulos, escopos, CAs, dependências, labels, responsáveis e estado inicial propostos.
2. Verificar no GitHub os labels e o Project existentes; não assumir que o planejamento local equivale a estado remoto.
3. Criar o Epic `[UC26] Listar Eventos` e as sete Sub-Issues aprovadas, vinculando-as pelo número real retornado pelo GitHub.
4. Adicionar os itens ao Project e manter todos em `Backlog` até que a DoR e a revisão humana permitam outro estado.
5. Registrar URLs e números reais em documentação de evidências, sem inventá-los.

## 7. Pendências

| Pendência | Estado |
|---|---|
| Aprovação do estudante para a especificação UC26 | Aprovada formalmente em 2026-11-24 às 15:22 (-03:00) |
| Autorização e execução da Etapa 2 | Autorizada e concluída localmente em 2026-11-24 |
| Confirmação de responsáveis, revisores e prioridade | A definir pela equipe |
| Verificação de labels e estado real do Project | Não executada |
| Criação de Issues/labels/Project no GitHub | Não autorizada nem executada |
| Implementação, testes e alteração da coleção HTTP | Etapa 2 concluída localmente em 2026-11-24; sem publicação/Issues |
