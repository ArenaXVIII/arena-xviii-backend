# UC05 - Registrar Ingresso: decisões e especificação

**Data:** 2026-12-01 · **Branch:** `feature/uc05-registrar-inscricao`, criada a partir de `feature/uc10-registrar-realizacao`

## Fontes

Especificação: `docs/casos-de-uso.md`, seção 5.5. Planejamento técnico: `docs/planejamento/UC05/01-01-analise-tecnica.md`. Diretrizes adicionais da estudante: prompt de continuação do módulo de Eventos e resposta sobre o formato do corpo.

## Decisões

| # | Tema | Decisão | Origem |
|---|---|---|---|
| H01 | Rota | `POST /events/:eventId/tickets` | Conceito de ingresso definido pela estudante; rota baseada no Material 01 |
| H02 | Códigos HTTP | Evento inexistente -> 404, evento inelegível ou vendas encerradas -> 409, dados obrigatórios ausentes -> 422, falha de persistência -> 500 genérico | Material 01 |
| H03 | Corpo | Campos na raiz: `{ "name": "...", "email": "..." }` | Escolha da estudante |
| H04 | Conceito | Cada ingresso é uma entidade `Ticket`, vinculada a um evento, e nasce `pending` | Decisão da estudante |
| C01 | Prazo de vendas | Rejeitar depois de `salesDeadline`; no instante exato do prazo, aceitar (`now <= salesDeadline`) | Regra candidata para definir o limite inclusivo |
| C02 | Formato de e-mail | `@IsEmail` no DTO; formato inválido retorna 400, enquanto ausência é regra de domínio 422 | Candidata: validação de formato na borda |
| C03 | Dados | Sem associação obrigatória a Associado e sem limite de ingressos | Dúvidas do Material 01 não especificadas pela estudante; fora do escopo |
| C04 | Persistência | Tabela `tickets` própria, com estado `text` e `CHECK` (`pending`/`confirmed`) | Decisão da estudante e padrão de persistência |

O preço do ingresso não é copiado para uma cobrança durante o registro; UC06 lê `ticketPrice` do evento e grava no próprio ingresso o valor pago quando confirmar. UC05 não integra Financeiro.

## Contrato e critérios de aceite

| Código | Critério |
|---|---|
| CA-UC05-01 | Evento `in_organization` com vendas abertas e dados presentes cria e persiste um ingresso `pending` vinculado ao evento |
| CA-UC05-02 | Evento inexistente ou removido logicamente retorna `404`; nenhum ingresso é criado |
| CA-UC05-03 | Evento fora de `in_organization` retorna `409`; nenhum ingresso é criado |
| CA-UC05-04 | Prazo de vendas ultrapassado retorna `409`; nenhum ingresso é criado |
| CA-UC05-05 | Nome ausente/vazio ou e-mail ausente retorna `422`; nenhum ingresso é criado |
| CA-UC05-06 | `eventId` inválido, tipo errado ou formato de e-mail inválido retorna `400` antes do service |
| CA-UC05-07 | Falha de persistência retorna `500` genérico |
| CA-UC05-08 | O contrato de resposta contém somente os campos públicos definidos; rotas anteriores permanecem inalteradas |
