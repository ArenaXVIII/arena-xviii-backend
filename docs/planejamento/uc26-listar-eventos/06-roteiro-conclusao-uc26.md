# UC26 — Roteiro de conclusão

## Passos

| Passo | Ação | Situação |
|---:|---|---|
| 1 | Revisar a implementação local e a matriz dos 14 critérios. | Feito |
| 2 | Executar build, lint, testes unitários/HTTP, integração PostgreSQL isolada e E2E em memória. | Feito |
| 3 | Executar o modo read-only do `run-checks.sh`, incluindo fixture publicada e URL inválida. | Feito |
| 4 | Executar o modo completo e `--durability`, validando a persistência após reiniciar somente a API. | Feito: 35/35 e 38/38 checks; linha completa idêntica após restart |
| 5 | Revisar as alterações, aprovar mensagens de commit sugeridas e versionar as unidades. | Pendente (estudante) |
| 6 | Publicar Epic/Sub-Issues e adicionar itens ao Project. | Pendente (estudante); nenhum item foi criado |
| 7 | Abrir e revisar PR(s), registrando números e evidências reais. | Pendente (estudante); nenhum PR foi criado |
| 8 | Fazer merge do(s) PR(s) aprovado(s) na ordem definida pela equipe. | Pendente (estudante); nenhum merge foi feito |
| 9 | Fechar as Issues/Sub-Issues com links para PR e evidências; fechar o Epic e mover o Project para Done. | Pendente (estudante); Issues/Project não foram alterados |
| 10 | Confirmar formalmente conclusão do UC26 e registrar o encerramento. | Pendente (estudante) |

## Provas disponíveis

- Matriz de critérios: `05-matriz-evidencias-uc26.md`.
- Auditoria arquitetural: `04-auditoria-arquitetural-uc26.md`.
- Contrato aprovado: `02-uc-listar-eventos.md`.
- Testes no banco isolado: `test/events.postgres.integration.test.ts`.
- API em memória e cenários HTTP: `test/events-listing.e2e-spec.ts` e `test/events-listing.http-spec.ts`.
- Verificação operacional somente leitura: `http-rest-client/containerizado/run-checks.sh --uc26-readonly`.
- Verificação completa no contêiner de desenvolvimento: `run-checks.sh` (35/35) e `--durability` (38/38), com evidências em `runtime-validation-report.md`.
- Limitação de dados: o banco não tinha eventos publicados (`total=0`); os scripts criaram apenas dois registros `planning`, sem modificar registros existentes.

## Ressalvas

- O branch atual é `feature/uc26-listar-eventos`; não foi criado branch durante esta execução.
- Não há números de Issues, PRs ou commits: nenhuma operação no GitHub ou commit foi realizada.
- A autorização de execução foi concedida para UC26 e usada somente para as duas inserções de verificação e o restart da API em `--durability`.
- `method/`, `state.yaml` e `project-profile.md` não existem no workspace; validações de método foram substituídas por conferência manual documentada.

## Encerramento

Não acrescentado: depende da confirmação do estudante após revisão e conclusão dos passos pendentes.
