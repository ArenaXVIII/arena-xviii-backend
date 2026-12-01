# ADR-004 — Restauração de evento excluído fora do UC28

- **Status:** Aceita
- **Data:** 2026-12-01
- **Decisores:** Luna Ribeiro (por delegação do padrão de execução)
- **Caso de uso / fase:** UC28 — Alterar Evento; Etapa 1

## Contexto
`deletedAt` existe, mas nenhum UC o preenche ou limpa. Alterar um evento excluído poderia ser confundido com restaurá-lo.

## Decisão
Evento com `deletedAt` preenchido é tratado como inexistente (`404`). Restaurar não faz parte do UC28.

## Condição para retomar
Especificação de um UC de exclusão/restauração de evento.

## Consequências
- (+) Excluído e inexistente são indistinguíveis, como no UC26/UC27.
- (−) Nenhuma forma de corrigir um evento excluído por engano.

## Alternativas consideradas
- Permitir alterar excluídos — descartada: mistura alteração com restauração.
