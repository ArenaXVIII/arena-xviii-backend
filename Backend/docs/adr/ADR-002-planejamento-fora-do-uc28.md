# ADR-002 — Data, local e planejamento fora do UC28

- **Status:** Aceita
- **Data:** 2026-12-01
- **Decisores:** Luna Ribeiro (por delegação do padrão de execução)
- **Caso de uso / fase:** UC28 — Alterar Evento; Etapa 1

## Contexto
A classe `Event` tem `date`, `location`, `budget`, `responsibles` e `activities`. O catálogo (`docs/casos-de-uso.md`) atribui esses dados ao UC02 (Definir Planejamento, Planejamento → Planejado) e ao UC08 (Remarcar Evento, RN03). Alterá-los num "alterar evento" genérico contornaria as transições de estado e a RN01.

## Decisão
O UC28 altera **somente `name`**. Os demais atributos são ignorados no corpo (`whitelist: true`).

## Condição para retomar
Revisão do catálogo de UCs que retire esses atributos do UC02/UC08.

## Consequências
- (+) Não invade UC02/UC08 e preserva o ciclo de vida do Evento.
- (−) Corrigir um erro de digitação em `location` exige o UC02/UC08, ainda não implementados.

## Alternativas consideradas
- Permitir todos os atributos de planejamento no UC28 — descartada porque duplica o UC02 e contorna a RN03.
