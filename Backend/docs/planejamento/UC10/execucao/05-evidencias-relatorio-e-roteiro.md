# UC10 - Evidências, relatório e roteiro

**Data:** 2026-12-01

## Matriz de evidências

| CA | Teste que prova | Situação |
|---|---|---|
| CA-UC10-01 | Entidade `event-held.entity.spec.ts` (data atingida e posterior); service `events-held.service.spec.ts`; contrato `events-held.http-spec.ts` (campos exatos); E2E (transição); PostgreSQL (status persistido) | Coberto |
| CA-UC10-02 | Service (inexistente e removido); contrato (404); E2E (inexistente); `--uc10-readonly` | Coberto |
| CA-UC10-03 | Entidade (sete estados rejeitados sem alteração); service (estado `planned`); contrato (409); E2E (estado `planned`) | Coberto |
| CA-UC10-04 | Entidade (data futura e data ausente); service (data futura); contrato (409); E2E (data futura) | Coberto |
| CA-UC10-05 | Contrato HTTP (`eventId` inválido retorna 400 sem chamar o service); `--uc10-readonly` | Coberto |
| CA-UC10-06 | Service propaga falha de persistência; contrato retorna 500 genérico | Coberto |
| CA-UC10-07 | `PUBLIC_EVENT_STATUSES` não foi alterada; E2E confirma `GET` do evento `held` retorna 404 | Coberto |
| CA-UC10-08 | Suítes completas de build, lint, testes, E2E e integração | Coberto |

## Fatos

| Verificação | Resultado |
|---|---|
| RED - `pnpm test` seletivo | 23 falhas esperadas: método de entidade/service ausente e rota `PATCH /events/:eventId/held` retornando 404 |
| RED - E2E seletivo | 3 falhas esperadas: rota inexistente (404) |
| RED - PostgreSQL seletivo | 1 falha esperada: método `registerEventHeld` ausente; os 8 testes anteriores passaram |
| GREEN - `pnpm build` | Exit 0 |
| GREEN - `pnpm lint` | Exit 0 |
| GREEN - `pnpm test` | 30 arquivos, 216 testes passaram |
| GREEN - `pnpm test:e2e` | 10 arquivos, 43 testes passaram |
| GREEN - `pnpm test:integration` | 1 arquivo, 9 testes passaram |
| Script | Bash `-n` passou pelo Git Bash; `git ls-files --eol` confirmou `i/lf`, `w/lf`, `attr/text eol=lf`; `git ls-files -s` confirmou modo `100755` |
| API em memória | `GET /` respondeu 200 na porta 3080; `--uc10-readonly` executou 2 checagens, 2 passaram e 0 falharam; processo encerrado |
| Banco de desenvolvimento | Nenhuma migration aplicada; nenhuma gravação feita |
| Migration UC10 | Não necessária: `held` já existe no enum PostgreSQL `events_status_enum`; a integração executa em transação revertida no banco de testes |

## Roteiro

| Passo | Ação | Situação |
|---|---|---|
| 1 | Decisões, especificação, implementação, testes e coleção | Feito |
| 2 | Validar com a equipe a regra candidata RN-UC10-02, que compara o instante de `date` com o horário atual | Pendente |
| 3 | Aplicar migrations UC08/UC09 no banco de desenvolvimento, se aprovado pela estudante | Pendente (não autorizado nesta execução) |
| 4 | Executar `run-checks.sh` completo e publicar a branch | Pendente (não autorizado nesta execução) |
