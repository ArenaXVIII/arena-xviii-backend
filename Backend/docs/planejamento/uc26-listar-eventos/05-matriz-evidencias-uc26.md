# UC26 — Matriz de evidências

## Critérios de aceite

| Critério | Evidência executável | Resultado |
|---|---|---|
| CA-UC26-01 — consulta anônima retorna 200 | `test/events-listing.e2e-spec.ts`: `is public, includes past published events, and returns only the closed item contract`; `test/events-listing.http-spec.ts`: contrato GET. | Atendido |
| CA-UC26-02 — somente `published` e não excluídos | E2E prepara `planned`, `in_organization`, removido e publicados; teste TypeORM também exclui estados e `deletedAt`. | Atendido |
| CA-UC26-03 — eventos passados ainda publicados aparecem | E2E ordena e retorna fixture com data passada; integração PostgreSQL contém fixture passada. | Atendido |
| CA-UC26-04 — campos exatos e data ISO | `test/events-listing.http-spec.ts`: `transforms query parameters and returns the exact public response shape`; E2E compara o objeto integral. | Atendido |
| CA-UC26-05 — padrão 1/20 e total antes da paginação | E2E: `uses the default page size and accepts the maximum page size`; integração valida `total` constante em duas páginas filtradas. | Atendido |
| CA-UC26-06 — limite 100 aceito e demais inválidos dão 400 | E2E: máximo 100 e casos parametrizados 0, 101, decimal e texto; script read-only confirma 100 e 101. | Atendido |
| CA-UC26-07 — data crescente, desempate por `eventId` | Primeiro E2E e integração PostgreSQL verificam ordem estável com datas empatadas. | Atendido |
| CA-UC26-08 — nome parcial, case-insensitive, trim e termo vazio | E2E: `applies a trimmed, case-insensitive partial name filter`; adaptador em memória e integração PostgreSQL. | Atendido |
| CA-UC26-09 — lista sem resultados é 200 com total zero | E2E: `returns an empty 200 page when no results or no later page exist`. | Atendido |
| CA-UC26-10 — página além do fim é vazia e preserva total | Mesmo E2E e integração PostgreSQL, que compara o total na página 2; script read-only valida página além do fim. | Atendido |
| CA-UC26-11 — padrão de `page` e validação 400 | E2E valida padrão e casos 0, negativo, decimal e texto; HTTP verifica que inválidos não chamam o serviço. | Atendido |
| CA-UC26-12 — falha de leitura produz 500 genérico | HTTP e E2E injetam falha de persistência e verificam corpo genérico sem mensagem interna. | Atendido |
| CA-UC26-13 — operação não altera dados | E2E: `does not mutate repository data while listing`; teste de serviço também verifica ausência de `save`. | Atendido |
| CA-UC26-14 — `date` e `location` nulos falham sem resposta parcial | E2E e PostgreSQL têm cenários distintos para cada campo nulo, com o registro inconsistente fora da primeira página. | Atendido |

## Comandos e resultados finais

| Comando | Código | Resultado observado |
|---|---:|---|
| `pnpm build` | 0 | Build NestJS concluído. |
| `pnpm lint` | 0 | Oxlint/type-aware sem erros. |
| `pnpm test` | 0 | 9 arquivos; 33 testes aprovados. |
| `pnpm test:integration` | 0 | PostgreSQL isolado; 1 arquivo, 4 testes aprovados. |
| `pnpm test:e2e` | 0 | Ambiente em memória; 3 arquivos, 18 testes aprovados. |
| `bash -n http-rest-client/containerizado/run-checks.sh` | 0 | Sintaxe Bash válida. |
| `run-checks.sh --uc26-readonly`, API `NODE_ENV=test` com fixture publicada em memória | 0 | 15 verificações aprovadas, 0 falhas. |
| `run-checks.sh --uc26-readonly`, `BASE_URL=http://127.0.0.1:9` | 1 | Detecção negativa esperada: 0 verificações aprovadas, 15 falhas. |
| `run-checks.sh` completo, API atualizada e PostgreSQL de desenvolvimento | 0 | 35 verificações aprovadas, 0 falhas; 1 evento `planning` criado e persistido. |
| `run-checks.sh --durability` | 0 | 38 verificações aprovadas, 0 falhas; 1 evento `planning` criado; a linha JSON completa permaneceu idêntica após restart somente da API. |

## Limitação observada no ambiente

- Antes da execução havia `total=0` eventos publicados no banco de desenvolvimento; após as duas verificações permaneceu `total=0`. Portanto, o contrato de lista vazia foi confirmado no contêiner real, mas não havia fixture publicada para validar um item real nesse ambiente. Os testes E2E e de integração isolados cobrem itens publicados e seus campos.
- A API foi reconstruída a partir do workspace atual porque o contêiner anterior respondia 404 a `GET /events`. O Docker build (incluindo `pnpm build`) passou e a rota respondeu 200 após recriar somente `api`.
- Nenhum teste de navegador foi criado: o sistema é API REST sem interface HTML/SPA; os testes HTTP/E2E apropriados foram executados.
