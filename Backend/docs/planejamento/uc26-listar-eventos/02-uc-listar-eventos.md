# UC26 — Listar Eventos

> **Estado:** especificação da Etapa 1 aprovada formalmente pelo estudante em 2026-11-24 às 15:22 (-03:00); Etapa 2 posteriormente autorizada e concluída em 2026-11-24.\
> **Data:** 2026-11-24\
> **Referência estrutural:** UC03 — Divulgar Evento, em `docs/casos-de-uso.md`, seção 5.3. As regras de negócio do UC03 não são transplantadas para este caso.


> **Alteração aprovada em 2026-12-01 (Luna Ribeiro):** a consulta pública passa a incluir eventos `in_organization` (vendas abertas, UC04), além de `published`. Implementada pela constante `PUBLIC_EVENT_STATUSES` (`src/common/enum/event-status.enum.ts`). Os nomes `listPublishedEvents`/`findPublishedEventById` foram preservados (regra de não renomear contratos existentes); "published" neles passa a significar "visível publicamente". Regras e critérios afetados estão marcados abaixo.

## 1. Identificação

| Item | Valor |
|---|---|
| Código | UC26 |
| Nome | Listar Eventos |
| Sistema | ARENA XVIII — Sistema de Gestão de Atlética Universitária |
| Módulo | Eventos |
| Tipo | Consulta / listagem |
| Entidade | `Event` |
| Estado da especificação | Aprovada formalmente pelo estudante em 2026-11-24 às 15:22 (-03:00) |
| Referência de processo | UC03 — Divulgar Evento |

## 2. Objetivo

Permitir que qualquer visitante, sem autenticação, consulte eventos cujo estado atual seja `published`, aplicando filtro opcional por nome, paginação e ordenação cronológica. A consulta não altera eventos nem grava dados.

## 3. Atores

| Ator | Papel | Situação |
|---|---|---|
| Visitante público / consumidor HTTP | Solicita a listagem e recebe os eventos elegíveis | Acesso anônimo confirmado pelo estudante |
| Sistema | Valida a consulta, lê os eventos elegíveis, ordena e pagina o resultado | — |

O ator provisório “Diretoria” do UC03 pertence ao fluxo de divulgação e não é herdado como ator deste caso.

## 4. Pré-condições

1. A API está disponível.
2. O consumidor pode acessar o endpoint sem autenticação.
3. Os parâmetros opcionais, quando fornecidos, respeitam as validações deste caso.
4. Não é necessário haver eventos cadastrados; uma coleção vazia é um resultado válido.

## 5. Pós-condições

| Resultado | Pós-condição |
|---|---|
| Sucesso | A API retorna uma página da coleção filtrada e ordenada, com metadados. Nenhum registro é alterado. |
| Sem resultados | A API retorna HTTP 200 com `items: []` e os metadados calculados para a consulta. |
| Falha | Nenhum registro é alterado. Falha de consulta retorna erro HTTP genérico sem detalhes internos. |

## 6. Fluxo principal

1. O visitante envia `GET /events`, opcionalmente com `page`, `limit` e `name`.
2. O sistema aplica `page=1` quando o parâmetro estiver ausente e `limit=20` quando este estiver ausente.
3. O sistema valida `page` e `limit`; `page` deve ser inteiro maior ou igual a 1 e `limit` inteiro entre 1 e 100.
4. Se `name` for fornecido, o sistema remove espaços externos. Um termo vazio após essa normalização é tratado como filtro ausente.
5. O sistema seleciona somente eventos com estado atual `published` e `deletedAt` nulo.
6. O sistema aplica, se houver termo, correspondência parcial de nome sem diferenciar maiúsculas de minúsculas.
7. Antes da paginação, o sistema verifica todos os eventos correspondentes aos filtros. Se qualquer um tiver `date` ou `location` nulo, interrompe a operação e retorna FE-UC26-03; não retorna uma página parcial.
8. O sistema ordena por `date` crescente e, em datas iguais, por `eventId` crescente. Eventos elegíveis com data passada permanecem incluídos; não há corte temporal.
9. O sistema calcula `total` após os filtros e antes de limitar a página.
10. O sistema retorna HTTP 200 no formato:

```json
{
  "items": [
    {
      "eventId": "550e8400-e29b-41d4-a716-446655440000",
      "name": "Interatléticas",
      "status": "published",
      "date": "2026-11-20T18:00:00.000Z",
      "location": "Ginásio UTFPR Medianeira"
    }
  ],
  "page": 1,
  "limit": 20,
  "total": 1
}
```

O JSON acima ilustra somente o formato acordado; os valores são fictícios e não constituem evidência de evento existente.

### Parâmetros de consulta

| Parâmetro | Obrigatório | Padrão / limites | Semântica |
|---|---:|---|---|
| `page` | Não | `1`; inteiro >= 1 | Página, numerada a partir de 1 |
| `limit` | Não | `20`; inteiro entre 1 e 100 | Quantidade máxima de itens na página |
| `name` | Não | Sem limite definido | Substring case-insensitive; espaços externos removidos; vazio após trim é ignorado |

### Contrato de cada item

| Campo | Tipo de domínio / persistência | Forma HTTP e origem | Incluído |
|---|---|---|---:|
| `eventId` | `string`; coluna PostgreSQL `uuid` | String | Sim |
| `name` | `string` | String | Sim |
| `status` | `EventStatus`; exposto atualmente por `Event.getStatus()` | String do enum; neste resultado será `published` | Sim |
| `date` | `Date \| null`; coluna `timestamptz` anulável | String ISO-8601 | Sim |
| `location` | `string \| null`; coluna `text` anulável | String | Sim |
| `deletedAt` | `Date \| null` | Campo interno de elegibilidade, nunca exposto | Não |
| `budget`, `responsibles`, `activities`, `createdAt`, `updatedAt` | Existem no domínio/ORM | Fora do contrato solicitado | Não |

**Invariante relevante:** a RN01 do domínio exige data e local definidos antes de um evento ser publicado. O tipo e o schema, contudo, permitem valores nulos. A especificação não corrige esses registros: se um deles for elegível para a consulta, aplica-se o erro genérico definido na RN-UC26-12.

## 7. Fluxos alternativos e de exceção

| Código | Situação | Passo | Resultado |
|---|---|---:|---|
| FA-UC26-01 | Não há eventos que correspondam ao estado, exclusão lógica e filtro | 5–6 | HTTP 200, `items: []`, `total: 0` |
| FA-UC26-02 | A página solicitada está além da última página | 9 | HTTP 200, `items: []`; `total` continua indicando a quantidade de registros que corresponde aos filtros |
| FA-UC26-03 | `name` contém apenas espaços | 4 | O filtro é ignorado; a consulta prossegue sem filtro por nome |
| FE-UC26-01 | `page` ou `limit` não é inteiro ou está fora dos limites | 3 | HTTP 400; nenhuma consulta de listagem deve ser executada |
| FE-UC26-02 | Falha técnica durante a leitura da persistência | 5–9 | HTTP 500 genérico, sem SQL, stack trace ou detalhes internos |
| FE-UC26-03 | Um evento correspondente aos filtros tem `date` ou `location` nulo | 7 | HTTP 500 genérico; a operação inteira é interrompida, sem resposta parcial ou detalhes internos |

## 8. Regras de negócio

| Código | Regra | Origem | Classificação |
|---|---|---|---|
| RN-UC26-01 | A listagem é pública e não exige autenticação | Decisão do estudante em 2026-11-24 | Confirmada |
| RN-UC26-02 | Somente eventos cujo estado atual é `published` ou `in_organization` são elegíveis | Decisão do estudante; **alterada em 2026-12-01** (antes: só `published`) | Confirmada |
| RN-UC26-03 | Evento com `deletedAt` não nulo nunca é elegível | Decisão do estudante; o campo existe, mas ainda não há operação no projeto que o preencha | Confirmada |
| RN-UC26-04 | Uma data passada não exclui um evento que ainda esteja em `published` | Decisão do estudante; não há regra atual que proíba divulgação com data passada | Confirmada |
| RN-UC26-05 | A ordenação é determinística: `date` crescente e desempate por `eventId` crescente | Decisão do estudante | Confirmada |
| RN-UC26-06 | O filtro `name`, quando não vazio após trim, corresponde parcialmente e sem distinção entre maiúsculas/minúsculas | Decisão do estudante | Confirmada |
| RN-UC26-07 | `page` começa em 1; `limit` padrão é 20 e o máximo é 100 | Decisão do estudante | Confirmada |
| RN-UC26-08 | O total representa todos os resultados após os filtros e antes da paginação | Decisão do estudante | Confirmada |
| RN-UC26-09 | Uma coleção sem resultados ou uma página além do fim é sucesso HTTP 200 | Decisão do estudante | Confirmada |
| RN-UC26-10 | Cada item contém exatamente os cinco campos aprovados; campos internos não são serializados | Decisão do estudante e contrato HTTP fechado | Confirmada |
| RN-UC26-11 | A consulta não modifica o estado do domínio ou os dados persistidos | Propriedade de leitura confirmada para o caso | Confirmada |
| RN-UC26-12 | Se qualquer evento correspondente aos filtros tiver `date` ou `location` nulo, a operação inteira falha com HTTP 500 genérico e sem detalhes internos | Decisão do estudante em 2026-11-24 | Confirmada |

Todas as regras deste caso estão confirmadas; não há regras candidatas pendentes de validação.

## 9. Validações e restrições

| Entrada / condição | Regra |
|---|---|
| `page` ausente | Usar `1` |
| `page` fornecido | Inteiro maior ou igual a `1`; inválido retorna HTTP 400 |
| `limit` ausente | Usar `20` |
| `limit` fornecido | Inteiro de `1` a `100`; inválido retorna HTTP 400 |
| `name` ausente | Não aplicar filtro |
| `name` composto apenas por espaços | Ignorar o filtro após trim |
| `name` não vazio | Correspondência parcial sem diferenciar maiúsculas/minúsculas |
| Evento com status diferente de `published` | Excluir da coleção |
| Evento com `deletedAt` diferente de `null` | Excluir da coleção |
| Data passada | Não excluir se as outras regras de elegibilidade forem atendidas |
| Falha de leitura | HTTP 500 genérico; não expor detalhes de infraestrutura |
| Evento correspondente aos filtros com `date` ou `location` nulo | HTTP 500 genérico; não retornar página parcial nem expor detalhes do registro |

Os limites são exclusivamente os confirmados nesta especificação. Não há tamanho máximo de `name` documentado; não se inventa um.

## 10. Requisitos funcionais

| Código | Requisito |
|---|---|
| RF-UC26-01 | O sistema deve permitir a consulta anônima da coleção por `GET /events`. |
| RF-UC26-02 | O sistema deve incluir somente eventos com estado atual `published` e `deletedAt` nulo. |
| RF-UC26-03 | O sistema deve incluir eventos de data passada quando ainda estiverem em `published` e não estiverem excluídos logicamente. |
| RF-UC26-04 | Cada item deve conter exatamente `eventId`, `name`, `status`, `date` e `location`; `date` deve ser serializada em ISO-8601. |
| RF-UC26-05 | O sistema deve aceitar `page` e `limit`, aplicando padrões 1 e 20 e limite máximo 100, e retornar `items`, `page`, `limit` e `total`. |
| RF-UC26-06 | O sistema deve ordenar por `date` ascendente e por `eventId` ascendente em caso de empate. |
| RF-UC26-07 | O sistema deve aceitar filtro opcional `name` com correspondência parcial case-insensitive; espaços externos devem ser removidos e termo vazio ignorado. |
| RF-UC26-08 | O sistema deve retornar HTTP 200 com `items: []` quando nenhum evento corresponder ou quando a página estiver além do fim. |
| RF-UC26-09 | O sistema deve responder HTTP 400 para `page` ou `limit` inválidos, sem executar a consulta de listagem. |
| RF-UC26-10 | O sistema deve responder HTTP 500 genérico para falha técnica de leitura, sem revelar detalhes internos. |
| RF-UC26-11 | O sistema deve responder HTTP 500 genérico, sem revelar detalhes internos ou retornar uma página parcial, se qualquer evento correspondente aos filtros tiver `date` ou `location` nulo. |
| RF-UC26-12 | O sistema deve executar a listagem sem gravar, remover ou alterar eventos. |

## 11. Considerações arquiteturais

1. Acrescentar uma operação de consulta ao contrato `IEventsRepository`, sem alterar `findEventById` ou `save` e sem expor tipos do TypeORM no contrato.
2. Implementar a mesma semântica nos adaptadores TypeORM e em memória.
3. Coordenar a consulta por uma operação de `EventsService`, sem acoplar o serviço à camada HTTP ou ao ORM.
4. Criar DTO de consulta para validação de `page`, `limit` e `name`, DTO de resposta paginada e mapper HTTP dedicado. Não retornar diretamente `Event` ou `EventOrmEntity`.
5. Adicionar `GET /events` ao controller do módulo. A rota não substitui `POST /events` nem `PATCH /events/:eventId/publish`.
6. Preservar a separação existente entre mapper HTTP e `EventMapper` de persistência.
7. Não é indicada migration para os campos propostos: todos já existem. Índice só deve ser proposto posteriormente se houver evidência de necessidade de desempenho.
8. Os testes devem preparar dados controlados em ambiente isolado, incluindo eventos `published` elegíveis, estados não elegíveis, exclusão lógica e registros inconsistentes com `date` ou `location` nulo. Testes do adaptador TypeORM usam exclusivamente o banco PostgreSQL isolado de testes; testes E2E usam o repositório em memória selecionado em `NODE_ENV=test`. Não executar contra o banco de desenvolvimento.
9. A coleção do Material 13 pode receber cenários adicionais em atividade futura; os arquivos existentes devem ser preservados. Nenhum `.http`, README ou script foi modificado nesta etapa.

## 12. Critérios de aceite

| Código | Critério verificável | Rastreabilidade |
|---|---|---|
| CA-UC26-01 | Uma requisição anônima válida a `GET /events` retorna HTTP 200 | RF-UC26-01, RN-UC26-01 |
| CA-UC26-02 | Resultados contêm apenas eventos em estado atual `published` ou `in_organization` com `deletedAt = null`; os demais estados e removidos não aparecem (**alterado em 2026-12-01**) | RF-UC26-02, RN-UC26-02, RN-UC26-03 |
| CA-UC26-03 | Um evento com data passada permanece elegível se ainda estiver em `published` e não estiver excluído | RF-UC26-03, RN-UC26-04 |
| CA-UC26-04 | Cada item contém exatamente `eventId`, `name`, `status`, `date` e `location`; `status` é `published` e `date` é ISO-8601 | RF-UC26-04, RN-UC26-10 |
| CA-UC26-05 | Sem parâmetros, a resposta usa `page: 1` e `limit: 20`; `total` é contado após o filtro e antes da paginação | RF-UC26-05, RN-UC26-07, RN-UC26-08 |
| CA-UC26-06 | `limit=100` é aceito; valores não inteiros, menores que 1 ou maiores que 100 retornam HTTP 400 | RF-UC26-05, RF-UC26-09, RN-UC26-07 |
| CA-UC26-07 | Resultados aparecem em `date` ascendente; datas iguais são ordenadas por `eventId` ascendente | RF-UC26-06, RN-UC26-05 |
| CA-UC26-08 | O filtro `name` encontra substrings sem distinção de maiúsculas/minúsculas e ignora espaços externos; termo vazio após trim não restringe os resultados | RF-UC26-07, RN-UC26-06 |
| CA-UC26-09 | Sem resultados correspondentes, a resposta é HTTP 200 com `items: []` e `total: 0` | RF-UC26-08, RN-UC26-09 |
| CA-UC26-10 | Uma página além da última retorna HTTP 200 com `items: []` e preserva o `total` calculado para os filtros | RF-UC26-08, RN-UC26-09 |
| CA-UC26-11 | `page` ausente usa 1; `page` não inteiro ou menor que 1 retorna HTTP 400 | RF-UC26-05, RF-UC26-09, RN-UC26-07 |
| CA-UC26-12 | Se a leitura falhar, a resposta é HTTP 500 genérica sem SQL, stack trace ou detalhes internos | RF-UC26-10 |
| CA-UC26-13 | O fluxo não executa operações de gravação, atualização ou exclusão no repositório | RF-UC26-12, RN-UC26-11 |
| CA-UC26-14 | Com dados de teste isolados, se qualquer evento correspondente aos filtros tiver `date` nulo ou `location` nulo, a resposta é HTTP 500 genérica, sem detalhes do registro e sem página parcial; cada campo nulo é verificado em cenário próprio | RF-UC26-11, RN-UC26-12, FE-UC26-03 |

## 13. Escopo

### Incluído

- Consulta pública e somente leitura de eventos em estado atual `published`.
- Exclusão lógica pela condição `deletedAt = null`.
- Resposta paginada com os campos aprovados.
- Filtro opcional por nome, ordenação determinística e os fluxos de resultado vazio/erro definidos.
- Contrato e implementação correspondentes nas camadas de aplicação, persistência e HTTP.
- Testes coerentes com os critérios, incluindo integração PostgreSQL isolada e testes HTTP/E2E seguros.
- Proposta documental para Issues e futura ampliação da coleção REST Client.

### Fora do escopo

- Cadastro, divulgação, atualização, remarcação, cancelamento ou exclusão de eventos.
- Retornar eventos em `in_organization`, `rescheduled`, `cancelled`, `held`, `closed` ou outros estados diferentes de `published`.
- Excluir evento apenas por a data ser passada.
- Expor `budget`, `responsibles`, `activities`, timestamps internos ou `deletedAt`.
- Autenticação, autorização, canais de divulgação e mudanças no ciclo de vida.
- Migration ou alteração de schema, salvo nova necessidade comprovada e aprovada.
- Testes de carga, aplicação em banco de desenvolvimento e publicação no GitHub nesta etapa.

## 14. Matriz de rastreabilidade

| Origem | Comportamento | Requisito(s) | Critério(s) de aceite |
|---|---|---|---|
| Ator / acesso público | Consulta anônima | RF-UC26-01, RN-UC26-01 | CA-UC26-01 |
| Fluxo principal, passos 1–3 | Rota e validação dos parâmetros | RF-UC26-01, RF-UC26-05, RF-UC26-09 | CA-UC26-01, CA-UC26-05, CA-UC26-06, CA-UC26-11 |
| Fluxo principal, passo 4 | Normalização e busca parcial case-insensitive | RF-UC26-07, RN-UC26-06 | CA-UC26-08 |
| Fluxo principal, passos 5–6 | Elegibilidade por status e exclusão lógica | RF-UC26-02, RN-UC26-02, RN-UC26-03 | CA-UC26-02 |
| RN-UC26-04 | Data passada permanece elegível se o estado for `published` | RF-UC26-03 | CA-UC26-03 |
| RN-UC26-10 | Campos públicos fechados | RF-UC26-04 | CA-UC26-04 |
| Fluxo principal, passo 8; RN-UC26-05 | Ordem por data e desempate por identificador | RF-UC26-06 | CA-UC26-07 |
| Fluxo principal, passos 2–3 e 9; RN-UC26-07, RN-UC26-08 | Padrões, limites e metadados de paginação | RF-UC26-05 | CA-UC26-05, CA-UC26-06, CA-UC26-11 |
| FA-UC26-01, RN-UC26-09 | Coleção vazia é sucesso | RF-UC26-08 | CA-UC26-09 |
| FA-UC26-02 | Página além do fim é sucesso vazio | RF-UC26-08 | CA-UC26-10 |
| FA-UC26-03 | Termo de busca vazio após trim é ignorado | RF-UC26-07, RN-UC26-06 | CA-UC26-08 |
| FE-UC26-01 | Consulta inválida | RF-UC26-09 | CA-UC26-06, CA-UC26-11 |
| FE-UC26-02 | Falha de persistência | RF-UC26-10 | CA-UC26-12 |
| FE-UC26-03, RN-UC26-12 | Inconsistência de dado obrigatório | RF-UC26-11 | CA-UC26-14 |
| Pós-condição de falha / RN-UC26-11 | Consulta não modifica dados | RF-UC26-12 | CA-UC26-13 |

## 15. Pendências e gate

- **Decisões funcionais:** confirmadas pelo estudante em 2026-11-24 e consolidadas neste documento.
- **Tratamento de inconsistência:** `date` e `location` são anuláveis no schema, embora RN01 exija ambos para publicar. Se um registro elegível violar essa invariante, a decisão confirmada é retornar HTTP 500 genérico, conforme RN-UC26-12, RF-UC26-11, FE-UC26-03 e CA-UC26-14.
- **Aprovação da especificação:** aprovada formalmente pelo estudante em 2026-11-24 às 15:22 (-03:00).
- **Etapa 2:** na aprovação desta especificação, ainda dependia de autorização explícita. Essa autorização foi concedida posteriormente e a implementação foi concluída em 2026-11-24; resultados constam na matriz de evidências e no resumo de execução.
- **Issues, labels, Project, branch e versionamento:** não iniciados; aguardam autorização própria.

**Próximo passo na aprovação da especificação:** aguardar autorização para iniciar a Etapa 2. A etapa foi autorizada e concluída posteriormente em 2026-11-24; versionamento e governança no GitHub permanecem fora deste documento e pendentes.\
**Perguntas em aberto:** nenhuma decisão funcional pendente.
