# Resumo da execução — UC28 Alterar Evento

## Ponto de partida

Logo depois do UC27, a estudante pediu para seguir com o UC28. Pela decisão de 2026-12-01 (padrão UC26/UC27, parar só em lacuna real), as perguntas iniciais e o gate foram substituídos pelas propostas P1 a P13 do prompt, com uma troca: o prompt sugeria `PUT`, mas a estudante tinha escolhido "alterar via `PATCH` parcial" como padrão do projeto, então a rota ficou `PATCH /events/:eventId`. Não havia descrição prévia do módulo 0.

## Decisões confirmadas

Só o `name` é alterável e é obrigatório no corpo. A validação é a mesma do cadastro: ausente, vazio ou não string dão `400`, e só espaços dá `422` com "Event name is required and cannot be empty.". Atributos extras no corpo são ignorados. Evento inexistente ou excluído dá `404`, e evento `cancelled` ou `closed` dá `409` (regra candidata, a validar com a equipe). O mesmo nome responde `200` sem mexer em `updatedAt`. A resposta traz `eventId`, `name`, `status`, `date` e `location`, com `date` e `location` podendo ser `null`. Concorrência ficou como "vale a última gravação".

## Etapa 1, planejamento e documentação

A busca não achou nada do UC28 (Decisão A). Foram criados `00` a `03` em `docs/planejamento/uc28-alterar-evento/` e a pasta `docs/adr/`, com a ADR-002 (data, local e planejamento ficam no UC02/UC08), a ADR-003 (concorrência adiada) e a ADR-004 (restauração de excluído fora). A numeração começa em 002 porque a ADR-001 já é citada nas análises como "monólito em camadas". A pasta `docs/uc/` não foi criada: a tabela de cobertura ficou em `05-matriz-evidencias-uc28.md`.

## Implementação

No domínio, `Event` ganhou `rename()`, que remove espaços, recusa nome vazio, bloqueia `cancelled` e `closed` e só avança `updatedAt` quando o nome muda. Para isso, `name` virou um getter sobre um campo privado, e todo código que lia `event.name` continua funcionando. O Service ganhou `renameEvent()`, reaproveitando `findEventById` e `save` sem mudar o Repository. Na fronteira HTTP entraram os DTOs de parâmetro (UUID) e de corpo (mesmas regras do `CreateEventDto`), um DTO e um mapper de resposta, e o filtro passou a traduzir as duas exceções novas. Não houve migration.

Os cenários REST Client estão em `http-rest-client/events/uc28-alterar-evento/` e `containerizado/05-events-alterar-evento.http`. O `run-checks.sh` ganhou o modo `--uc28-readonly`, que só manda `PATCH` que falham antes de gravar. No modo completo, ele altera o evento que o próprio script cria, depois da checagem de durabilidade.

## Cobertura final

São 18 itens cobertos, 1 parcial (concorrência real, ADR-003) e 1 aguardando evidência (modo completo do `run-checks.sh` contra o contêiner).

## O que deu errado ou ficou diferente

- O primeiro RED falhou porque os arquivos das exceções não existiam. Criei só essas duas classes e rodei de novo, e aí o RED falhou pelo motivo certo.
- Um heredoc grande demais quebrou o shell na hora de criar os `.http`. Nada foi gravado, e os arquivos foram escritos de novo, um a um.
- O prompt sugeria `PUT`, e foi usado `PATCH`, pela decisão anterior da estudante.

## Autorizações que afetaram o ambiente

Nenhuma gravação no banco de desenvolvimento. O contêiner `arenaxviii-postgres-test`, iniciado no UC27, foi usado para a integração.

## Resultados verificados

| Comando | Resultado |
|---|---|
| `pnpm build` / `pnpm lint` | Exit 0 / exit 0 |
| `pnpm test` | 15 arquivos, 74 testes (antes: 47) |
| `pnpm test:e2e` | 5 arquivos, 30 testes (antes: 23) |
| `pnpm test:integration` | 1 arquivo, 6 testes (antes: 5) |
| `run-checks.sh --uc28-readonly` / `--uc27-readonly` / `--uc26-readonly` | 5/5, 4/4, 15/15, contra a API em memória |

## O que ainda não tem prova

O `run-checks.sh` completo contra o contêiner `api`, que grava no banco de desenvolvimento.

## Onde está tudo

Na branch local `feature/uc28-alterar-evento`, criada a partir de `feature/uc27-buscar-evento`, com os commits `e26e6cd`, `8e0e395` e `80530b6` mais o desta documentação. Nada foi enviado ao GitHub.

## Pendências

- Validar com a equipe a RN-UC28-03 (bloquear `cancelled` e `closed`).
- Push e PRs.

**Próximo passo:** as transições do Evento: UC02 (Definir Planejamento), UC04, UC08 a UC11.

**Perguntas em aberto:** a RN-UC28-03 confere com o que a equipe espera?
