# ADR-003 — Controle de alterações simultâneas adiado no UC28

- **Status:** Aceita
- **Data:** 2026-12-01
- **Decisores:** Luna Ribeiro (por delegação do padrão de execução)
- **Caso de uso / fase:** UC28 — Alterar Evento; Etapa 1

## Contexto
Duas alterações do mesmo evento ao mesmo tempo podem se sobrescrever. Evitar isso exige um atributo de versão, migration e mudança de contrato (ex.: `409` por versão desatualizada).

## Decisão
Adiar. Vale a última gravação (*last write wins*, RN-UC28-06, candidata). O teste CA-UC28-11 apenas documenta que duas alterações em sequência deixam o valor da última.

## Condição para retomar
Mais de um atributo alterável, ou custo real de perder alteração relatado pela Diretoria.

## Consequências
- (+) Sem atributo novo nem migration.
- (−) Uma alteração pode ser perdida silenciosamente.

## Alternativas consideradas
- Coluna `version` com bloqueio otimista do TypeORM — descartada por ora: atributo novo e mudança de contrato sem demanda.
