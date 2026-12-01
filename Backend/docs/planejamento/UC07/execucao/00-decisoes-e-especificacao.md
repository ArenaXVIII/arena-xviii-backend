# UC07 - Acompanhar Tarefas: decisoes e especificacao

**Data:** 2026-12-01 · **Branch:** `feature/uc07-acompanhar-tarefas`, criada a partir de `feature/uc06-confirmar-inscricao`

## Fontes

Especificacao: `docs/casos-de-uso.md`, secao 5.7. Planejamento tecnico: `docs/planejamento/UC07/01-01-analise-tecnica.md`. Modelagem adicional definida pela estudante no prompt de continuidade.

## Modelo e contratos

| Tema | Decisao | Origem |
|---|---|---|
| Entidade | `Task`, vinculada a um evento, com `taskId`, `eventId`, descricao, responsavel opcional, estado, `createdAt` e `updatedAt` | Decisao da estudante |
| Estados | `pending` ao criar; transicao para `done` ao concluir | Decisao da estudante |
| Regra de evento | Criar, listar e concluir somente enquanto o evento estiver `in_organization` | Decisao da estudante |
| Descricao | Obrigatoria; ausencia ou vazio e regra de dominio 422 | Decisao da estudante e FA03 |
| Responsavel | Texto opcional; normalizado com trim, vazio vira `null` | Hipotese tecnica |
| Criacao | `POST /events/:eventId/tasks`, corpo `{ "description": "...", "responsible": "..." }` | Rota do Material 01; corpo/modelo definidos para esta UC |
| Listagem | `GET /events/:eventId/tasks`, resposta em lista ordenada por criacao e `taskId` | Contrato tecnico |
| Conclusao | `PATCH /events/:eventId/tasks/:taskId/done` | Contrato tecnico |
| Conclusao repetida | Tarefa ja `done` retorna 409, sem alterar dados | Hipotese tecnica, nao definida na especificacao |
| Persistencia | Tabela `event_tasks`, estado `text` com `CHECK` (`pending`/`done`) | Padrao do repositorio |

## Criterios de aceite

| Codigo | Criterio |
|---|---|
| CA-UC07-01 | Evento `in_organization` aceita criar tarefa `pending`, com descricao e responsavel opcional |
| CA-UC07-02 | Evento inexistente/removido retorna 404; nao cria nem altera tarefa |
| CA-UC07-03 | Evento fora de `in_organization` rejeita criacao, listagem e conclusao com 409 |
| CA-UC07-04 | Descricao ausente/vazia retorna 422; nao cria tarefa |
| CA-UC07-05 | Listagem retorna apenas tarefas daquele evento em ordem estavel |
| CA-UC07-06 | Concluir tarefa pendente altera estado para `done` e persiste |
| CA-UC07-07 | Tarefa inexistente ou nao pertencente ao evento retorna 404 |
| CA-UC07-08 | Conclusao repetida retorna 409 (hipotese tecnica) |
| CA-UC07-09 | IDs invalidos retornam 400 antes do service; contrato nao expoe campos internos |
| CA-UC07-10 | Falha de persistencia retorna 500 generico |
