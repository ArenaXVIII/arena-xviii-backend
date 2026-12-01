# UC10 - Registrar Realização: decisões e especificação

**Data:** 2026-12-01 · **Branch:** `feature/uc10-registrar-realizacao`, criada a partir de `feature/uc09-cancelar-evento`

## Fontes

Especificação: `docs/casos-de-uso.md`, seção 5.10. Planejamento técnico: `docs/planejamento/UC10/01-01-analise-tecnica.md`. Diretrizes adicionais da estudante: prompt de continuação do módulo de Eventos.

## Decisoes

| # | Tema | Decisao | Origem |
|---|---|---|---|
| H01 | Rota | `PATCH /events/:eventId/held` | Diretriz da estudante / Material 01 |
| H02 | Códigos HTTP | FA01 -> 404, FA02 -> 409, FA03 -> 409; falha de persistência -> 500 genérico | Diretriz da estudante / Material 01 |
| H03 | Regra de data | `Event.registerEventHeld(now?)` recebe o horário atual como parâmetro opcional; a operação é aceita quando `now >= event.date` | Diretriz da estudante |
| H04 | Resposta | `200` `{ eventId, status: "held", updatedAt, message: "Realização do evento registrada com sucesso." }` | Convenção dos endpoints existentes |
| C01 | RN-UC10-02 | Regra candidata: a realização só pode ser registrada a partir do instante representado por `date`; se `date` estiver ausente, tratar como data ainda não alcançada | Proposta técnica do Material 01; tratamento de data ausente e comportamento defensivo |
| C02 | Registros adicionais | Nenhum campo novo de persistência; `held` já existe em `EventStatus` e no tipo de status persistido | Inspeção do código e migrations |
| D01 | Revisão geral | Continua fora de escopo; não há regra implementada sobre revisão | Dúvida do Material 01 |
| D02 | Dados da realização | Nenhum dado adicional é registrado | Dúvida do Material 01 |

`now` é utilizado somente na verificação da data. O estado e `updatedAt` só mudam depois das validações. A comparação usa o instante UTC/epoch representado por `Date`, sem arredondamento para o dia civil.

## Contrato e criterios de aceite

| Codigo | Criterio |
|---|---|
| CA-UC10-01 | Evento `in_organization`, com data alcançada, passa a `held`, avança `updatedAt`, persiste e retorna somente os campos definidos na resposta |
| CA-UC10-02 | Evento inexistente ou removido logicamente retorna `404`; nada é salvo |
| CA-UC10-03 | Estado diferente de `in_organization` retorna `409`; entidade permanece inalterada |
| CA-UC10-04 | Data futura ou ausente retorna `409`; entidade permanece inalterada |
| CA-UC10-05 | `eventId` não UUID retorna `400` sem chamar o Service |
| CA-UC10-06 | Falha de persistência retorna `500` genérico |
| CA-UC10-07 | `held` não passa por outra transição implementada indevidamente e não integra `PUBLIC_EVENT_STATUSES` |
| CA-UC10-08 | Rotas e comportamentos das UCs anteriores permanecem inalterados |
