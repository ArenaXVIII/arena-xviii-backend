# UC02 — Referência e decisões da execução

**Data:** 2026-12-01 · **Branch:** `feature/uc02-definir-planejamento` (local, a partir de `feature/uc28-alterar-evento`)

## Fontes

| Fonte | Caminho |
|---|---|
| Especificação (Rascunho) | `docs/casos-de-uso.md`, seção 5.2 |
| Planejamento do Material 01 (Epic, 7 Sub-Issues, H01/H02, D01–D03) | `docs/planejamento/UC02/01-01` a `01-12` |
| Ciclo de vida e RN01 | `docs/visao-geral.md` |
| Método e padrões | prompts `docs/prompts/casos-de-uso/uc2{6,7,8}-*/` (o UC02 não tem prompt próprio) |

O planejamento no GitHub (Epic e Sub-Issues) **já está proposto** em `docs/planejamento/UC02/01-03` e `01-04` e não é duplicado aqui. Existência verificada: nenhuma rota, método de domínio ou teste de "planning" em `src/` e `test/` (`grep -rn "planning\b\|definePlanning" src test` sem ocorrências de implementação).

## Decisões (padrão de delegação de 2026-12-01: adotar propostas existentes, parar só em lacuna)

| # | Tema | Decisão | Origem |
|---|---|---|---|
| H01 | Rota | `PUT /events/:eventId/planning` | Proposta do Material 01 (`01-01-analise-tecnica.md`) |
| H02 | Códigos | FA01 → 404, FA02 → 409, FA03 → 422, FA04 → 422, FE01 → 500 | Proposta do Material 01 |
| D01 | Planejamento parcial? | **Não**: só completo (RN-UC02-02 e RN-UC02-05); campos ausentes → `422` com `missingFields` | Especificação; dúvida D01 resolvida por delegação |
| D02 | Identificação de responsável | Mantida como `string[]` (como na entidade atual); vínculo com Associado fica para quando o módulo de Associados existir | Entidade atual; dúvida D02 mantida em aberto |
| D03 | Histórico da data anterior | Fora do escopo (sem atributo de histórico) | Dúvida D03 mantida em aberto |
| P1 | Tipos inválidos (data não ISO-8601, orçamento não numérico, listas não string) | `400` via `ValidationPipe`, como nos demais UCs | Padrão do projeto |
| P2 | Valor Monetário (RN-UC02-04) | Número finito, ≥ 0, com no máximo 2 casas decimais; inválido → `422` | Proposta técnica — validar |
| P3 | Data no passado | **Não** é recusada (a especificação não define) | Lacuna registrada |
| P4 | Remarcado sem data nova (FA04) | Data igual à atual → `422` | Proposta técnica da especificação |
| P5 | Resposta de sucesso | `200` `{ eventId, status, updatedAt, message }`, no padrão do UC03 | Padrão do projeto |
| P6 | Normalização | `location` e itens de `responsibles`/`activities` com `trim`; itens vazios descartados | Padrão de `name` |
