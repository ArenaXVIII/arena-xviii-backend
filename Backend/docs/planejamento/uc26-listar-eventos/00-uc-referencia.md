# UC26 — Referência, entradas e mapa de fontes

**Data da análise:** 2026-11-24\
**Etapa:** 1 — especificação aprovada; a implementação ainda não havia começado nesta análise e foi posteriormente autorizada e executada em 2026-11-24.
**Estado deste artefato:** fontes mapeadas; especificação e decisões funcionais aprovadas formalmente pelo estudante em 2026-11-24 às 15:22 (-03:00)

## 1. Valores informados pelo estudante

| Variável | Valor | Situação |
|---|---|---|
| `REF` | UC03 — Divulgar Evento | Confirmado |
| `ENTIDADE` | `Event`, módulo Eventos | Confirmado |
| `ALVO` | UC26 — Listar Eventos | Confirmado pelo estudante; não encontrado previamente no catálogo, código ou busca ao GitHub |
| `CAMPOS` | `eventId`, `name`, `status`, `date`, `location` | Confirmado em 2026-11-24, com `date` em ISO-8601 e `status` como string do enum |
| `ARTEFATOS` | `docs/planejamento/uc26-listar-eventos/` | Confirmado |
| Versionamento | Commit/push somente após autorização do estudante | Confirmado; os arquivos estão staged, sem commit ou push |

O diretório de artefatos não existia no início da atividade. Na análise inicial, os quatro documentos então produzidos ainda não estavam staged. Posteriormente, a Etapa 2 foi autorizada e executada em 2026-11-24. No estado atual, os artefatos do UC26 estão staged, mas sem commit ou push; a governança no GitHub continua pendente.

## 2. Mapa de fontes consultadas

| Fonte esperada | Situação | Caminho real / observação |
|---|---|---|
| Especificação `REF` | Encontrada e lida integralmente | `docs/casos-de-uso.md`, seção 5.3 — UC03 |
| Catálogo dos casos de uso | Encontrado e consultado | `docs/casos-de-uso.md` |
| Modelo conceitual e regras de domínio | Encontrado e consultado | `docs/visao-geral.md`, especialmente RN01 e ciclo de vida do Evento |
| Planejamento de referência do UC03 | Encontrado e consultado | `docs/planejamento/01-01-analise-tecnica.md` a `docs/planejamento/01-13-execucao-github-evidencias.md` |
| Material 01 e prompts 01–03 | Fontes correlatas encontradas | `docs/prompts/01-planejamento-de-Implementação-a-partir-de-casos-de-uso.md`, `02-automacao-e-configuracao-no-github.md`, `03-organizacao-da-equipe-e-revisao-de-issues-no-github.md`; artefatos de planejamento em `docs/planejamento/` |
| Materiais 04–05 | Fontes correlatas encontradas | Prompts 04–05 em `docs/prompts/`; artefatos correspondentes em `docs/planejamento/UC01/material-04/artefatos/` e `docs/planejamento/UC01/material-05/artefatos/` |
| Material 06 / prompts 06–07 | Não encontrados; estudante confirmou que as fontes não existem e autorizou prosseguir com o material local disponível | A ausência não foi preenchida por conteúdo reconstruído |
| Materiais 07–10 | Entregas encontradas e consultadas | `docs/entregas/material-07/` a `docs/entregas/material-10/`; prompts 08–10 em `docs/prompts/` |
| Material 11 | Entrega e prompt encontrados; contratos consultados | `docs/entregas/material-11/`; `docs/prompts/11-estabilizacao-e-testes-dos-contratos-http-da-api.md` |
| Material 12 | Oito artefatos encontrados e consultados | `docs/entregas/material-12/`; há também o roteiro complementar `12-roteiro-conclusao-uc03.md` |
| Material 13 | Oito artefatos, prompt e coleção encontrados e consultados | `docs/entregas/material-13/`, `docs/prompts/13-colecao-rest-client-e-verificacao-automatizada-da-api.md`, `docs/prompts/13-guia-verificacao-pos-atividade.md` e `http-rest-client/` |
| Decisões arquiteturais (ADRs) | Não encontradas | `docs/adr/` não existe nesta cópia |
| Índices/estado por UC | Não encontrados | `docs/uc/` não existe nesta cópia |
| Playbook e validadores | Não encontrados | `method/` não existe nesta cópia |
| Perfil do projeto | Não encontrado | `project-profile.md` não existe na raiz nem em `docs/` |
| Código, contratos e testes de Eventos | Encontrados e consultados | `src/modules/events/`, `src/common/enum/event-status.enum.ts`, `src/database/migrations/1794873600000-create-events-table.ts`, `test/` e configurações Vitest |
| Contrato HTTP e verificação anteriores | Encontrados e consultados | `docs/entregas/material-11/`, `docs/entregas/material-13/` e `http-rest-client/` |
| GitHub | Busca somente leitura realizada | A busca por UC26/listagem não encontrou Issue ou PR correspondente; retornou referências ao UC03 existente, incluindo Issue #12. Nenhum recurso foi criado ou alterado |

## 3. Como o REF será usado

O UC03 fornece a estrutura de identificação, objetivo, ator, pré/pós-condições, regras e fluxos. Suas regras de divulgação não serão copiadas como regras do UC26. Para atender ao pedido de documentação completa e aos requisitos mínimos do prompt, a especificação do UC26 acrescentará validações, requisitos funcionais, arquitetura, critérios de aceite, escopo e rastreabilidade.

## 4. Decisões confirmadas para a especificação

| Tema | Decisão confirmada pelo estudante |
|---|---|
| Acesso | Público, sem autenticação |
| Estados visíveis | Somente estado atual `published`; um evento deixa de aparecer ao mudar para `in_organization` ou outro estado |
| Datas passadas | Incluir quando o estado atual ainda for `published`; não aplicar corte temporal |
| Item da resposta | Exatamente `eventId`, `name`, `status`, `date`, `location`; `eventId`, `name`, `status` em string e `date` em ISO-8601 |
| Paginação | `page` começa em 1 e tem padrão 1; `limit` padrão 20, máximo 100; resposta `{ items, page, limit, total }`; `total` após filtro e antes da paginação |
| Coleção sem resultados | HTTP 200 com `items: []`; página além do fim também retorna 200 com lista vazia |
| Filtro por nome | Parcial, case-insensitive, removendo espaços externos; termo vazio após trim é ignorado |
| Ordenação | `date` ascendente e `eventId` ascendente como desempate estável; com datas passadas incluídas, a ordem crescente coloca as datas mais antigas primeiro |
| Exclusão lógica | Não retornar evento com `deletedAt` não nulo |
| Consulta inválida | HTTP 400 para parâmetros de paginação inválidos |
| Falha de persistência/leitura | HTTP 500 genérico, sem detalhes internos |
| Inconsistência dos dados | Se um evento elegível tiver `date` ou `location` nulo, retornar HTTP 500 genérico, sem expor detalhes internos |

As decisões descrevem o escopo solicitado; não afirmam que a rota ou os comportamentos já estejam implementados. A regra para campos nulos foi confirmada em 2026-11-24, após a revisão documental.

**Aprovação formal:** o estudante aprovou a especificação da Etapa 1 e todas as decisões funcionais em 2026-11-24 às 15:22 (-03:00). Naquele momento, essa aprovação ainda não autorizava a Etapa 2, a publicação de Issues ou o versionamento. A Etapa 2 foi autorizada posteriormente e concluída em 2026-11-24; Issues e versionamento permanecem pendentes.

## 5. Limites desta etapa

- Durante a Etapa 1, nenhum código, teste, migration, banco, arquivo do Material 13, Issue, branch, commit, push ou Pull Request foi alterado.
- A proposta de planejamento no GitHub será documental; Issues, labels e Project não serão criados nem atualizados.
- A Etapa 2 foi autorizada e concluída posteriormente. Permanecem pendentes o commit/push e a publicação de Issues, labels ou Project, sujeitos à governança e autorização próprias.
