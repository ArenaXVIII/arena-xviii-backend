# UC06 - Confirmar Inscricao: decisoes e especificacao

**Data:** 2026-12-01 · **Branch:** `feature/uc06-confirmar-inscricao`, criada a partir de `feature/uc05-registrar-inscricao`

## Fontes

Especificacao: `docs/casos-de-uso.md`, secao 5.6. Planejamento tecnico: `docs/planejamento/UC06/01-01-analise-tecnica.md`.

## Decisoes

| # | Tema | Decisao | Origem |
|---|---|---|---|
| H01 | Rota | `PATCH /events/:eventId/tickets/:ticketId/confirm` | Escolha da estudante |
| H02 | Corpo | Sem corpo; chamar a operacao confirma o pagamento | Decisao da estudante |
| H03 | Pagamento | Para ingresso confirmado, registrar `paymentAmount = ticketPrice` do evento; valor `0` confirma sem pagamento adicional | Decisao da estudante |
| H04 | Reconfirmacao | Ingresso ja confirmado retorna 409 e nao altera o ingresso | Decisao da estudante |
| C01 | Evento/ingresso | O ingresso deve pertencer ao `eventId` informado; divergencia retorna 404 | Candidata tecnica |
| C02 | Exclusao | Evento ou ingresso inexistente/removido retorna 404 | Padrao existente |
| C03 | Participante | Nome e e-mail presentes sao obrigatorios; ingressos inconsistentes continuam sujeitando-se a 422 | Regras UC05/UC06 |

## Criterios de aceite

| Codigo | Criterio |
|---|---|
| CA-UC06-01 | Ingresso pendente e participante valido confirma para `confirmed`, grava `paymentAmount = ticketPrice` e persiste |
| CA-UC06-02 | Evento com `ticketPrice = 0` confirma sem pagamento e grava `paymentAmount = 0` |
| CA-UC06-03 | Ingresso inexistente, removido ou pertencente a outro evento retorna 404 |
| CA-UC06-04 | Ingresso ja confirmado retorna 409 sem alterar estado nem valor |
| CA-UC06-05 | Participante incompleto no ingresso retorna 422 sem alterar ou persistir |
| CA-UC06-06 | `eventId` ou `ticketId` invalido retorna 400 antes do service |
| CA-UC06-07 | Falha de persistencia retorna 500 generico |
| CA-UC06-08 | Contrato publica somente campos definidos, sem propriedades internas |
