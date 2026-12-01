# UC11 - Fechamento Financeiro: decisoes e especificacao

**Data:** 2026-12-01 · **Branch:** `feature/uc11-fechamento-financeiro`, criada a partir de `feature/uc07-acompanhar-tarefas`

## Fontes

Especificacao: `docs/casos-de-uso.md`, secao 5.11. Planejamento tecnico: `docs/planejamento/UC11/01-01-analise-tecnica.md`. Diretrizes da estudante para UC11.

## Decisoes

| # | Tema | Decisao | Origem |
|---|---|---|---|
| H01 | Rota | `POST /events/:eventId/financial-closing` | Rota proposta pelo Material 01 |
| H02 | Corpo | `{ "expensesTotal": 123.45 }`; campo requerido | Escolha da estudante para informar despesas |
| H03 | Receita | Soma de `paymentAmount` dos ingressos `confirmed` do evento | Decisao da estudante; UC06 registra o valor pago |
| H04 | Pendencias | Havendo ingresso `pending`, rejeitar com 409 e informar a quantidade; sem persistir | Decisao da estudante / RN05 |
| H05 | Resultado | `financialResult = ticketRevenue - expensesTotal` | Confirmado pela estudante; RN-UC11-03 |
| H06 | Campos persistidos | `ticketRevenue`, `expensesTotal` e `financialResult` no evento | Representacao do resultado no evento |
| C01 | Estado | Somente `held` pode ser fechado; sucesso muda para `closed` | Ciclo de vida do evento |
| C02 | Valor | Receita e despesas aceitam valores monetarios nao negativos com ate 2 casas decimais; despesas zero sao permitidas | Candidata tecnica seguindo UC04 |
| C03 | Resposta | Sucesso retorna `200` e os tres totais, status e `updatedAt` | Candidata tecnica |
| C04 | Outras receitas | Escopo simplificado soma apenas ingressos confirmados; patrocinios e outras receitas ficam fora | Restricao explicitada pela estudante |
| C05 | Repeticao | Evento ja `closed` nao pode ser fechado novamente; retorna 409 | Candidata derivada de transicao de estado unica |

## Criterios de aceite

| Codigo | Criterio |
|---|---|
| CA-UC11-01 | Evento `held`, sem ingressos pendentes, fecha e muda para `closed` |
| CA-UC11-02 | `ticketRevenue` e a soma dos valores pagos nos ingressos `confirmed`; `financialResult` e receita menos despesas |
| CA-UC11-03 | `expensesTotal` ausente retorna 422; valor nao numerico retorna 400; valor negativo ou com mais de 2 casas retorna 422 |
| CA-UC11-04 | Um ou mais ingressos `pending` bloqueiam o fechamento com 409 e quantidade informada; evento nao muda |
| CA-UC11-05 | Evento inexistente/removido retorna 404; status diferente de `held` retorna 409 |
| CA-UC11-06 | Ingresso confirmado sem valor pago e dado financeiro inconsistente: rejeitar sem alterar evento |
| CA-UC11-07 | `eventId` invalido retorna 400 antes do service |
| CA-UC11-08 | Falha de persistencia retorna 500 generico |
| CA-UC11-09 | Resposta da operacao contem somente os campos publicos de fechamento |
