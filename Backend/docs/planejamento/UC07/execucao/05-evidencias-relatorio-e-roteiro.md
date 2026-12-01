# UC07 - Evidencias, relatorio e roteiro

**Data:** 2026-12-01

## Matriz de evidencias

| CA | Teste que prova | Situacao |
|---|---|---|
| CA-UC07-01 | Entidade/service, HTTP, E2E e PostgreSQL: cria tarefa pendente vinculada ao evento | Coberto |
| CA-UC07-02 | Service e HTTP rejeitam evento inexistente com 404, sem persistencia | Coberto |
| CA-UC07-03 | Entidade, service e E2E rejeitam criar/listar/concluir em evento fora de `in_organization` | Coberto |
| CA-UC07-04 | Entidade/service e E2E rejeitam descricao ausente/vazia com 422 | Coberto |
| CA-UC07-05 | Service, HTTP e E2E listam tarefas do evento em ordem estavel | Coberto |
| CA-UC07-06 | Entidade/service, E2E e PostgreSQL persistem estado `done` | Coberto |
| CA-UC07-07 | Service rejeita tarefa inexistente ou pertencente a outro evento sem salvar | Coberto |
| CA-UC07-08 | Entidade/service rejeitam repeticao sem modificar a tarefa (hipotese tecnica) | Coberto |
| CA-UC07-09 | HTTP valida UUIDs antes do service e nao expoe campos internos | Coberto |
| CA-UC07-10 | Service propaga falha de persistencia; filtro responde 500 generico | Coberto |

## Execucoes medidas

| Verificacao | Resultado |
|---|---|
| RED - unitario | 2 suites falharam na importacao porque `task.entity.js` ainda nao existia |
| RED - E2E | Suite falhou na importacao porque `in-memory-tasks.repository.js` ainda nao existia |
| RED - PostgreSQL | Suite falhou na importacao porque a migration `1796688000000-create-event-tasks-table.js` ainda nao existia |
| GREEN - `pnpm build` | Exit 0 |
| GREEN - `pnpm lint` | Exit 0, sem avisos |
| GREEN - `pnpm test` | 40 arquivos, 261 testes passaram |
| GREEN - `pnpm test:e2e` | 13 arquivos, 50 testes passaram |
| GREEN - `pnpm test:integration` | 1 arquivo, 12 testes passaram em PostgreSQL, transacao revertida |
| Script | Bash `-n` passou; LF e modo Git `100755` preservados |
| API em memoria | `--uc07-readonly`: 3 verificacoes passaram, 0 falharam |

## Hipoteses tecnicas para validacao

- Responsavel vazio e normalizado para `null`.
- Tarefa ja concluida retorna 409 em nova tentativa.
- Listagem ordenada por `createdAt` e depois `taskId`.

## Roteiro

| Passo | Acao | Situacao |
|---|---|---|
| 1 | Modelo, entidade, service, API, persistencia e testes UC07 | Feito |
| 2 | Colecao REST Client e modo somente leitura UC07 | Feito |
| 3 | Validar API em memoria com `--uc07-readonly` | Feito: 3/3 |
| 4 | Aplicar migration no banco de desenvolvimento, se aprovado | Pendente (nao autorizado) |
| 5 | Executar modo completo do script | Pendente (nao autorizado) |
