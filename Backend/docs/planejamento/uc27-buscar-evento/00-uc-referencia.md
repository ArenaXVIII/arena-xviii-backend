# UC27 — Referência, entradas e mapa de fontes

**Data da análise:** 2026-12-01
**Etapa:** 1 — especificação
**Estado deste artefato:** fontes mapeadas; decisões adotadas por delegação da estudante (ver seção 1)

## 1. Valores do processo

Em 2026-12-01 a estudante (Luna Ribeiro) decidiu, para toda a sequência de casos de uso de consulta e alteração, **adotar como padrão as decisões já aprovadas no UC26** e só interromper a execução quando houver lacuna real de especificação. As propostas do prompt `uc-buscar.md` (P1–P10) foram, portanto, adotadas sem nova rodada de perguntas e estão registradas abaixo como **Confirmado por delegação**.

| Variável | Valor | Situação |
|---|---|---|
| `REF` | UC26 — Listar Eventos (`docs/planejamento/uc26-listar-eventos/02-uc-listar-eventos.md`) | Confirmado por delegação |
| `ENTIDADE` | `Event`, módulo Eventos (`src/modules/events/entities/event.entity.ts`) | Confirmado por delegação |
| `CHAVE` | `eventId` (UUID, chave primária em `event.orm-entity.ts`) | Confirmado por delegação |
| `CAMPOS` | `eventId`, `name`, `status`, `date` (ISO-8601), `location` | Confirmado por delegação (mesmo item do UC26) |
| `ALVO` | UC27 — Buscar Evento por Identificador | Confirmado por delegação |
| `ARTEFATOS` | `docs/planejamento/uc27-buscar-evento/` | Confirmado por delegação |
| Versionamento | Commits locais, sem push nem PR | Confirmado pela estudante em 2026-12-01 |
| Descrição prévia (módulo 0) | Não fornecida | Observação: a especificação parte do UC26 e do código atual |

## 2. Mapa de fontes (somente leitura, 2026-12-01)

Observação: em 2026-12-01 o backend foi movido para `Backend/` (PR #108). Todos os caminhos abaixo são relativos a `Backend/`.

| Fonte esperada | Encontrada? | Caminho real |
|---|---|---|
| Catálogo e convenções de UC | Sim | `docs/casos-de-uso.md` |
| Modelo conceitual | Sim | `docs/visao-geral.md` |
| Índice do planejamento | Sim | `docs/planejamento/README.md` |
| Especificação e artefatos do UC26 | Sim | `docs/planejamento/uc26-listar-eventos/` |
| Planejamento do UC03 | Sim | `docs/planejamento/01-01` a `01-13` |
| Prompts dos Materiais | Sim | `docs/prompts/materiais/material-NN/` |
| Entregas dos Materiais 07–13 | Sim | `docs/entregas/material-07/` a `material-13/` |
| Material 06 / prompts 06–07 | Não | Ausência já confirmada no UC26; não reconstruído |
| `docs/adr/`, `docs/uc/`, `method/`, `project-profile.md` | Não | Observação: sem ADRs, sem `state.yaml` e sem validadores do método |
| Código de Eventos | Sim | `src/modules/events/`, `src/common/` |
| Testes | Sim | `test/`, `src/**/*.spec.ts` |
| Coleção HTTP | Sim | `http-rest-client/` |
| GitHub | Não consultado | Observação: `gh` não autenticado nesta máquina; busca de Issues/PRs pulada |

## 3. Como o REF é usado

O UC26 fornece a estrutura (15 seções) e as decisões transversais: acesso público, visibilidade apenas de `published` não excluídos, item com cinco campos, `500` genérico para dado inconsistente e para falha de persistência. Paginação, filtro por nome e ordenação do UC26 **não** se aplicam à busca por identificador.
