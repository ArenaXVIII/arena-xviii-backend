# UC11 - Fechamento Financeiro: evidencias, relatorio e roteiro

## Resultado

Fechamento implementado em `POST /events/:eventId/financial-closing`. O evento
precisa estar em `held`, nao pode ter ingresso pendente, e a receita considera
somente pagamentos registrados em ingressos confirmados. O sistema grava
`ticketRevenue`, `expensesTotal` e `financialResult` no evento, com
`financialResult = ticketRevenue - expensesTotal`.

## Matriz de criterios de aceite

| Criterio | Evidencia automatizada |
|---|---|
| CA-UC11-01/02 | Testes de entidade e service; fluxo E2E e persistencia PostgreSQL confirmam status `closed`, soma de pagamentos e resultado liquido. |
| CA-UC11-03 | Testes de entidade validam despesas ausentes, negativas e com mais de duas casas; teste E2E valida ausencia com HTTP 422; teste HTTP valida tipo incorreto com HTTP 400. |
| CA-UC11-04 | Teste de service, E2E e integracao PostgreSQL validam bloqueio por ingressos pendentes e ausencia de mutacao; resposta inclui `pendingCount`. |
| CA-UC11-05 | Testes de service validam evento inexistente e estado diferente de `held`; HTTP readonly confirma 404 para evento inexistente. |
| CA-UC11-06 | Teste de service rejeita ingresso confirmado sem `paymentAmount`, sem salvar o evento. |
| CA-UC11-07 | Teste HTTP e checagem readonly validam `eventId` invalido com HTTP 400. |
| CA-UC11-08 | Teste HTTP valida erro generico HTTP 500 em falha de persistencia, sem detalhes internos. |
| CA-UC11-09 | Teste HTTP verifica que a resposta contem somente os campos publicos de fechamento. |

## Execucoes realizadas

Comandos executados em `Backend/`:

| Comando | Resultado |
|---|---|
| `pnpm build` | Aprovado |
| `pnpm lint` | Aprovado |
| `pnpm test` | 43 arquivos, 276 testes aprovados |
| `pnpm test:e2e` | 14 arquivos, 53 testes aprovados |
| `pnpm test:integration` | 1 arquivo, 14 testes aprovados |
| `run-checks.sh --uc11-readonly` contra API em memoria (`NODE_ENV=test`, porta 3011) | 3 verificacoes aprovadas, 0 falhas |
| `git diff --check` | Aprovado |

O modo somente leitura cobriu `eventId` invalido (400), evento inexistente
(404) e tipo de despesas invalido (400). A API local foi encerrada depois da
checagem.

## Limites e seguranca de execucao

A migration `AddFinancialClosingToEvents1796774400000` foi executada pela
suíte PostgreSQL isolada, dentro de transacoes revertidas. Ela nao foi aplicada
ao banco de desenvolvimento. O modo completo de `run-checks.sh` nao foi
executado, pois grava um evento no banco de desenvolvimento.

## Roteiro de reproducao

1. Em `Backend/`, executar `pnpm build`, `pnpm lint`, `pnpm test`,
   `pnpm test:e2e` e `pnpm test:integration`.
2. Para a verificacao HTTP sem banco, iniciar a API em memoria com
   `NODE_ENV=test PORT=3011 node dist/main`.
3. Executar
   `BASE_URL=http://localhost:3011 bash http-rest-client/containerizado/run-checks.sh --uc11-readonly`
   em Bash e encerrar a API ao terminar.
4. Nao executar o modo completo nem aplicar a migration ao banco de
   desenvolvimento sem autorizacao.
