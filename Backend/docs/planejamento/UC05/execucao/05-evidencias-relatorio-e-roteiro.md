# UC05 - Evidencias, relatorio e roteiro

**Data:** 2026-12-01

## Matriz de evidencias

| CA | Teste que prova | Situacao |
|---|---|---|
| CA-UC05-01 | Entidade/service, contrato HTTP (campos exatos), E2E (ingresso persistido como `pending`) e PostgreSQL | Coberto |
| CA-UC05-02 | Service (inexistente/removido), contrato 404, E2E e integração PostgreSQL | Coberto |
| CA-UC05-03 | Entidade/service para estados inelegiveis, contrato HTTP 409 e E2E | Coberto |
| CA-UC05-04 | Entidade/service para prazo encerrado, HTTP 409 e integracao PostgreSQL | Coberto |
| CA-UC05-05 | Dominio e API: campos ausentes retornam 422 sem criar ingresso | Coberto |
| CA-UC05-06 | Contrato HTTP: UUID invalido nao chama service; E2E e modo `--uc05-readonly` para e-mail invalido | Coberto |
| CA-UC05-07 | Service propaga falha de persistencia e contrato retorna 500 generico | Coberto |
| CA-UC05-08 | Contrato HTTP verifica os campos exatos e rejeita `internalNote` | Coberto |

## Execucoes

| Verificacao | Resultado |
|---|---|
| RED - testes seletivos de entidade/service/HTTP | 11 falhas esperadas por metodos ausentes e rota 404; 4 testes passaram |
| RED - E2E seletivo | 2 falhas esperadas: rota inexistente |
| RED - PostgreSQL seletivo | 1 falha esperada: tabela `tickets` inexistente; os 9 testes anteriores passaram |
| GREEN - `pnpm build` | Exit 0 |
| GREEN - `pnpm lint` | Exit 0 |
| GREEN - `pnpm test` | 231 testes passaram |
| GREEN - `pnpm test:e2e` | 11 arquivos, 45 testes passaram; apos a assercao adicional para e-mail vazio, os 45 passaram novamente |
| GREEN - `pnpm test:integration` | 10 testes passaram |
| Script | Git Bash `-n` passou; `git ls-files --eol` confirmou `i/lf`, `w/lf`, `attr/text eol=lf`; `git ls-files -s` confirmou modo `100755` |
| API em memoria | `--uc05-readonly`: 3 verificacoes passaram; `--uc10-readonly`: 2 passaram; sem gravacoes |
| Banco de desenvolvimento | Nenhuma migration aplicada; `run-checks.sh` completo nao executado |
| Migration UC05 | `CreateTicketsTable1796601600000`; validada pela suite de integracao PostgreSQL, em transacao revertida |

## Roteiro

| Passo | Acao | Situacao |
|---|---|---|
| 1 | Decisoes, contrato, entidade, persistencia, testes e colecao UC05 | Feito |
| 2 | Validar com a equipe as regras candidatas C01 (limite inclusivo do prazo) e C02 (validacao de e-mail na borda HTTP) | Pendente |
| 3 | Aplicar a migration no banco de desenvolvimento, se aprovado pela estudante | Pendente (nao autorizado nesta execucao) |
| 4 | Executar `run-checks.sh` completo e publicar a branch | Pendente (nao autorizado nesta execucao) |
