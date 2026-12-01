# UC28 — Roteiro de conclusão

| Passo | Ação | Situação |
|---|---|---|
| 1 | Especificação e ADR-002 a ADR-004 | Feito (commit `e26e6cd`) |
| 2 | Implementação e testes | Feito (commit `8e0e395`) |
| 3 | Coleção REST Client e `run-checks.sh` | Feito (commit `80530b6`) |
| 4 | `pnpm test:integration` no `postgres-test` | Feito (2026-12-01, 6/6) |
| 5 | `run-checks.sh` completo contra o contêiner (grava no banco de desenvolvimento) | Pendente (estudante): exige autorização |
| 6 | Validar RN-UC28-03 (estados bloqueados) com a equipe | Pendente (estudante) |
| 7 | Push de `feature/uc27-buscar-evento` e `feature/uc28-alterar-evento`; PRs na ordem UC27 → UC28 | Pendente (estudante) |
| 8 | Epic/Sub-Issues (`03-planejamento-github.md`), merge, fechamento | Pendente (estudante) |

**Ordem de merge:** `feature/uc28-alterar-evento` foi criada a partir de `feature/uc27-buscar-evento` e contém os commits do UC27. Mergear o UC27 primeiro, ou só o UC28 (que leva os dois).

## Provas disponíveis

`05-matriz-evidencias-uc28.md`, `04-auditoria-arquitetural-uc28.md`, `07-relatorio-fatos-uc28.md`, `docs/adr/`.

## Ressalvas

- Nenhuma gravação no banco de desenvolvimento.
- Concorrência real não tratada (ADR-003).

## Encerramento

(Preencher quando a estudante confirmar a conclusão.)
