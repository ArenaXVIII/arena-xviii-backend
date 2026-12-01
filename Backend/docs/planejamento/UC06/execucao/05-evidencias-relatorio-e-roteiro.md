# UC06 - Evidencias, relatorio e roteiro

**Data:** 2026-12-01

## Matriz de evidencias

| CA | Teste que prova | Situacao |
|---|---|---|
| CA-UC06-01 | Entidade `ticket-confirm.entity.spec.ts`, service e E2E confirmam ingresso pago com `paymentAmount = ticketPrice` | Coberto |
| CA-UC06-02 | Entidade e E2E confirmam ingresso gratuito com `paymentAmount = 0` | Coberto |
| CA-UC06-03 | Service rejeita ingresso inexistente ou de outro evento; contrato/E2E retornam 404 | Coberto |
| CA-UC06-04 | Entidade/service/E2E rejeitam reconfirmacao com 409 | Coberto |
| CA-UC06-05 | Entidade rejeita participante incompleto com 422 sem alterar o ingresso | Coberto |
| CA-UC06-06 | Contrato HTTP valida ambos os UUIDs antes do service | Coberto |
| CA-UC06-07 | Service propaga falha de persistencia; filtro existente retorna 500 generico | Coberto |
| CA-UC06-08 | Contrato HTTP verifica os campos exatos e rejeita `internalNote` | Coberto |

## Execucoes

| Verificacao | Resultado |
|---|---|
| RED - unitario seletivo | 7 falhas esperadas: `confirm` e `confirmTicket` ausentes |
| RED - E2E seletivo | 2 falhas esperadas: rota inexistente 404 |
| RED - PostgreSQL seletivo | 1 falha esperada: `ticket.confirm` inexistente; 10 testes anteriores passaram |
| GREEN - `pnpm build` | Exit 0 |
| GREEN - `pnpm lint` | Exit 0, sem avisos |
| GREEN - `pnpm test` | 36 arquivos, 240 testes passaram |
| GREEN - `pnpm test:e2e` | 12 arquivos, 47 testes passaram |
| GREEN - `pnpm test:integration` | 1 arquivo, 11 testes passaram |
| Script | Bash `-n` passou; LF `i/lf/w/lf` e modo Git `100755` confirmados |
| API em memoria | `--uc06-readonly`: 2 verificacoes passaram e 0 falharam na porta 3082 |

## Roteiro

| Passo | Acao | Situacao |
|---|---|---|
| 1 | Decisoes, entidade, service, API, persistencia e testes UC06 | Feito |
| 2 | Colecao REST Client e modo somente leitura UC06 | Feito |
| 3 | Validar em API em memoria com `--uc06-readonly` | Feito: 2/2 |
| 4 | Aplicar migrations no banco de desenvolvimento | Pendente (nao autorizado) |
| 5 | Executar modo completo do script | Pendente (nao autorizado) |
