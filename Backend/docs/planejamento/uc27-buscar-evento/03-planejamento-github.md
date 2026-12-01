# UC27 — Planejamento no GitHub (proposta)

**Situação:** Proposto. Nada foi criado no GitHub (`gh` não autenticado; versionamento apenas local por decisão da estudante).

## Epic

**`[UC27] Buscar Evento por Identificador`**: implementar `GET /events/:eventId` conforme `02-uc-buscar-evento.md`.

Labels propostas: `type:feature`, `module:events`, `uc:UC27` (conforme `docs/planejamento/01-07-plano-labels.md`; existência no GitHub não verificada).

## Sub-Issues

| # | Título | Camada | Depende de | CAs |
|---|---|---|---|---|
| 1 | [UC27] Contrato `findPublishedEventById` no Repository | Domínio | — | CA-01 a CA-04 |
| 2 | [UC27] Adaptador em memória | Infraestrutura | 1 | CA-01 a CA-04 |
| 3 | [UC27] Adaptador TypeORM | Infraestrutura | 1 | CA-01 a CA-04, CA-07 |
| 4 | [UC27] `EventsService.getEventById` | Aplicação | 1 | CA-02 a CA-04 |
| 5 | [UC27] Endpoint, DTOs e mapper | HTTP | 4 | CA-01, CA-05, CA-06, CA-08 |
| 6 | [UC27] Verificação integrada (E2E e PostgreSQL) | Testes | 2, 3, 5 | CA-01 a CA-10 |
| 7 | [UC27] Coleção REST Client e `run-checks.sh` | Verificação | 5 | CA-09, CA-11 |

Responsáveis: A definir (equipe: Adriel Ostrovski, Bolivar Torres Neto, Luna Ribeiro). Estado inicial no Project: `Backlog`.
