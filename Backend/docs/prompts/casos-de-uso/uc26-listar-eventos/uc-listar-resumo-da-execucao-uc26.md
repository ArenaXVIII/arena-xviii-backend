# Resumo da execução — UC26 Listar Eventos

## Ponto de partida

A Etapa 2 foi iniciada após a aprovação formal do UC26. O escopo aprovado foi implementar `GET /events`, preservar os contratos do UC03 e comprovar os 14 critérios de aceite.

## Decisões confirmadas

O endpoint é público e somente leitura. Lista apenas eventos atualmente `published` e não excluídos logicamente; eventos passados continuam elegíveis. Cada item contém exatamente `eventId`, `name`, `status`, `date` e `location`. A ordenação é por data crescente e, em empate, `eventId` crescente. `name` é busca parcial case-insensitive com trim; `page` padrão é 1, `limit` padrão é 20 e o máximo é 100. Lista vazia ou página além do fim retorna 200. Parâmetros inválidos retornam 400. Falhas de leitura ou evento elegível com `date`/`location` nulo retornam 500 genérico, sem resposta parcial. UC02 permaneceu contextual e fora da implementação.

Houve autorização expressa posterior para as duas gravações controladas feitas pelos scripts completos; a execução de durabilidade também reiniciou somente a API. Não foram autorizados commits, push, Issues, PRs ou merges.

## Etapa 1 e planejamento

A execução utilizou os quatro documentos aprovados, preservados em `docs/planejamento/uc26-listar-eventos/00-uc-referencia.md`, `01-existencia-do-uc.md`, `02-uc-listar-eventos.md` e `03-planejamento-github.md`. As sete Sub-Issues continuam propostas; nenhuma Issue, label ou Project foi criada. Não há `state.yaml` nem `method/` neste repositório.

## Implementação

Foi acrescentada uma consulta tipada à porta de eventos e ao serviço. Os adaptadores em memória e TypeORM aplicam os mesmos filtros, ordenação, paginação e verificação de inconsistências antes de limitar a página. O controller publica `GET /events` com DTO de query, validação via `ValidationPipe` e mapper de resposta fechado. A consulta TypeORM reutiliza o schema atual; nenhuma entidade ou migration foi alterada. O legado `events.repository.memory.ts` foi preservado como caminho de import, reexportando o adaptador canônico.

Os cenários REST Client do UC26 foram criados em `http-rest-client/events/uc26-listar-eventos/` e `http-rest-client/containerizado/03-events-listar-eventos.http`. Com autorização do estudante, os dois `.http` existentes do UC03 foram movidos sem alteração textual para `events/uc03-divulgar-evento/`, sem stage. A coleção e seu índice de estrutura foram atualizados. `run-checks.sh` ganhou verificações GET e o modo `--uc26-readonly`; o modo normal e `--durability` mantêm o fluxo anterior, que grava no banco de desenvolvimento.

## TDD, testes e evidências

Os testes novos foram executados primeiro em RED: o serviço não possuía `listEvents`, os adaptadores não possuíam `listPublishedEvents`, e a rota GET retornava 404. Após a implementação, as suítes relacionadas passaram. Durante o ciclo, o build também revelou um adaptador legado duplicado sem o novo método; o caminho foi consolidado no adaptador canônico. Um teste PostgreSQL inicialmente assumiu uma ordem entre UUIDs aleatórios; a fixture foi corrigida para gerar a ordem explicitamente.

Os 14 critérios de aceite foram verificados, e a auditoria arquitetural foi concluída. Resultados finais observados:

| Verificação | Resultado |
|---|---|
| `pnpm build` | Exit 0 |
| `pnpm lint` | Exit 0 |
| `pnpm test` | Exit 0; 9 arquivos, 33 testes |
| `pnpm test:integration` | Exit 0; 1 arquivo, 4 testes no PostgreSQL isolado |
| `pnpm test:e2e` | Exit 0; 3 arquivos, 18 testes em memória |
| `bash -n http-rest-client/containerizado/run-checks.sh` | Exit 0 |
| `run-checks.sh --uc26-readonly` | Exit 0; 15/15 checks com fixture `published` em memória |
| Modo read-only com `BASE_URL` inalcançável | Exit 1 esperado; 0/15 checks passaram, falhas detectadas |
| Build/deployment containerizado | Exit 0; imagem reconstruída do workspace atual, `GET /events` mudou de 404 para 200 após recriar somente `api` |
| `run-checks.sh` completo | Exit 0; 35/35 checks, migration sem pendências, evento `planning` persistido |
| `run-checks.sh --durability` | Exit 0; 38/38 checks, comparação da linha completa passou após restart somente da API |
| Validação documental YAML | PyYAML carregou os dois relatórios YAML sem erro; exit 0 |

O runtime de teste foi iniciado em `NODE_ENV=test`, respondeu `GET /events` com 200 e foi encerrado após as verificações. Como o Bash disponível é WSL, foi necessário usar o gateway Windows em `BASE_URL`; `localhost` do WSL não alcançava o processo no Windows.

A validação YAML foi feita sem repetir testes. As verificações containerizadas foram executadas após autorização expressa.

## O que não foi executado

O banco de desenvolvimento não tinha eventos publicados (`GET /events` retornou 200 com `total=0`) antes nem depois dos scripts. Cada uma das duas execuções autorizadas criou um único evento `planning`; ambos foram confirmados no banco e nenhum registro existente foi alterado ou removido. A execução de durabilidade reiniciou somente `api`; PostgreSQL permaneceu saudável e sem reinício. Não houve publicação de eventos nem implementação do UC02. Nenhum E2E foi executado contra o banco de desenvolvimento; integração PostgreSQL usou `TEST_DB_*` isolado e E2E usou memória.

O teste PostgreSQL preexistente grava uma fixture com UUID aleatório no banco isolado a cada execução; a suíte foi invocada cinco vezes nesta atividade, adicionando cinco linhas de teste. As novas fixtures UC26 usam transações revertidas. Nenhuma fixture existente foi removida.

## Artefatos e pendências

- Auditoria: `docs/planejamento/uc26-listar-eventos/04-auditoria-arquitetural-uc26.md`.
- Matriz dos CAs: `docs/planejamento/uc26-listar-eventos/05-matriz-evidencias-uc26.md`.
- Roteiro: `docs/planejamento/uc26-listar-eventos/06-roteiro-conclusao-uc26.md`.
- Relatório factual: `docs/planejamento/uc26-listar-eventos/07-relatorio-fatos-uc26.md`.
- Validação runtime: `docs/planejamento/uc26-listar-eventos/runtime-validation-report.md`.
- Relatório de lote e checkpoint: `docs/planejamento/uc26-listar-eventos/batch-report.yaml` e `checkpoints/tasks-to-impl.yaml`.
- A validação PyYAML dos dois arquivos acima passou. As execuções containerizadas completas também foram concluídas; a limitação restante é que não havia eventos publicados no banco de desenvolvimento.

O branch já existente é `feature/uc26-listar-eventos`. Todas as alterações permanecem no worktree local e sem stage; o bit Git do script já é `100755` e o script mantém LF no índice e no diretório de trabalho. Os commits sugeridos por unidade estão registrados em `batch-report.yaml`; versionamento e operações no GitHub permanecem pendentes.

**Próximo passo:** revisar os resultados, especialmente a ausência de eventos publicados no banco de desenvolvimento, e decidir sobre versionamento e publicação das Issues.

**Limitação:** a API real foi verificada com lista vazia; eventos publicados foram cobertos por fixtures isoladas, sem criar ou alterar dados para UC02.
