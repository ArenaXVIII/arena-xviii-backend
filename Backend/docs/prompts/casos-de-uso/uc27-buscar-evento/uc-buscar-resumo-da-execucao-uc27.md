# Resumo da execução — UC27 Buscar Evento por Identificador

## Ponto de partida

Em 2026-12-01, com o backend recém-movido para `Backend/`, a estudante pediu para rodar os prompts de listar, buscar e alterar para todo o projeto. Ela decidiu adotar as decisões do UC26 como padrão e só interromper quando houvesse lacuna real. Por isso, as cinco perguntas iniciais e o gate da Etapa 1 deste prompt não foram feitos um a um: as propostas P1 a P10 foram adotadas e registradas como "Confirmado por delegação" em `00-uc-referencia.md`.

## Decisões confirmadas

`GET /events/:eventId` é público e somente leitura. Mostra apenas evento `published` e não excluído, com exatamente `eventId`, `name`, `status`, `date` (ISO-8601) e `location`. Inexistente, excluído e não divulgado respondem o mesmo `404` (`Event not found.`). Identificador que não é UUID responde `400` sem chamar o Service. Evento divulgado sem data ou local, e falha de leitura, respondem `500` genérico. A antiga URL `/events/rota-inexistente-uc26` passou a responder `400`, e a prova de rota inexistente agora usa `/events/<uuid>/inexistente`.

## Etapa 1 e planejamento

A busca no repositório não encontrou nada sobre o UC27 (Decisão A). Foram criados `00-uc-referencia.md`, `01-existencia-do-uc.md`, `02-uc-buscar-evento.md` e `03-planejamento-github.md` em `docs/planejamento/uc27-buscar-evento/`. O Epic e as sete Sub-Issues continuam só propostos: o `gh` não está logado nesta máquina e a estudante pediu commits apenas locais.

## Implementação

A porta `IEventsRepository` ganhou `findPublishedEventById`, implementado nos adaptadores em memória e TypeORM (sem migration, porque a busca é pela chave primária). O `EventsService` ganhou `getEventById`. O controller que já aplica o `EventsExceptionFilter` ganhou `@Get(':eventId')`, com `EventIdParamsDto` (originalmente `GetEventParamsDto`, unificado no UC04) (`@IsUUID()`), `GetEventResponseDto` e o mapper `toGetEventResponse`, que lança a nova `EventDataInconsistencyException`. `findEventById`, usado pela divulgação, não mudou.

Os cenários REST Client ficaram em `http-rest-client/events/uc27-buscar-evento/` e `http-rest-client/containerizado/04-events-buscar-evento.http`. O `run-checks.sh` ganhou o modo `--uc27-readonly`, e as mesmas checagens entraram no modo completo.

## TDD, testes e evidências

Os testes foram escritos antes e falharam pelo motivo certo: o método não existia e a rota respondia `404` de rota inexistente. Depois da implementação, tudo passou.

| Verificação | Resultado |
|---|---|
| `pnpm build` / `pnpm lint` | Exit 0 / exit 0 |
| `pnpm test` | 12 arquivos, 47 testes (antes: 9 e 33) |
| `pnpm test:e2e` | 4 arquivos, 23 testes (antes: 3 e 18) |
| `run-checks.sh --uc27-readonly` | 4/4, contra a API em memória na porta 3027 |
| `run-checks.sh --uc26-readonly` | 15/15, mesma API |
| `pnpm test:integration` | 1 arquivo, 5 testes, no banco de testes isolado |

## O que deu errado ou ficou diferente

- As perguntas e o gate foram substituídos pela decisão de delegação da estudante.
- Durante a execução apareceu um problema da reorganização em `Backend/`: o `.gitattributes` da raiz apontava para o caminho antigo e o `run-checks.sh` tinha perdido o bit de execução. Isso foi corrigido no commit `14ff2a2`.

## O que não foi executado

Na primeira passada o Docker Desktop estava parado. Depois que a estudante o abriu, só o contêiner de testes `arenaxviii-postgres-test` foi iniciado, e a integração passou (5/5). Sem `.env`, o Compose passou a chamar o projeto de `backend` (nome da pasta nova) e criou um volume vazio `backend_arenaxviii_postgres_test_data` antes de o nome `arena-xviii-backend` ser fixado por variável de ambiente; esse volume não foi removido. A verificação containerizada completa não foi executada e o banco de desenvolvimento não foi tocado.

## Artefatos e pendências

Os artefatos estão em `docs/planejamento/uc27-buscar-evento/` (`00` a `07`), e os commits locais na branch `feature/uc27-buscar-evento` são `637a494`, `d7eb230`, `49379c6` e `14ff2a2`, mais o commit desta documentação. Nada foi enviado ao GitHub.

**Próximo passo:** UC28 — Alterar Evento, com `uc-alterar-cobertura-real.md` e depois `uc-alterar.md`.

**Perguntas em aberto:** nenhuma que bloqueie.
