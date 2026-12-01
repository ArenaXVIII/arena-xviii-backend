# UC28 — Referência, entradas e mapa de fontes

**Data da análise:** 2026-12-01
**Etapa:** 1 — especificação
**Estado:** decisões adotadas por delegação da estudante (padrão UC26/UC27; ver `docs/planejamento/uc27-buscar-evento/00-uc-referencia.md`, seção 1)

## 1. Valores do processo

| Variável | Valor | Situação |
|---|---|---|
| Descrição prévia (módulo 0) | Não fornecida | Observação: a estudante seguiu sem ela |
| `REF` | UC27 — Buscar Evento por Identificador (`docs/planejamento/uc27-buscar-evento/02-uc-buscar-evento.md`); validação do nome do UC01 (`docs/casos-de-uso.md`, 5.1, e `CreateEventDto`) | Confirmado por delegação |
| `ENTIDADE` | `Event` | Confirmado por delegação |
| `CHAVE` | `eventId` (UUID; inválido → `400`) | Confirmado por delegação |
| `ALTERAVEIS` | Somente `name` | Confirmado por delegação (demais atributos pertencem ao UC02, UC08 ou às transições de estado; ADR-002) |
| `CAMPOS` | `eventId`, `name`, `status`, `date \| null`, `location \| null` | Confirmado por delegação; `updatedAt` **não** sai (mesmo contrato da busca) |
| `ALVO` | UC28 — Alterar Evento | Confirmado por delegação |
| `ARTEFATOS` | `docs/planejamento/uc28-alterar-evento/` | Confirmado por delegação |
| Estrutura de 3.5 | `docs/adr/` criada (ADRs são reaproveitáveis nos próximos UCs); `docs/uc/` **não** criada: a tabela de cobertura fica em `05-matriz-evidencias-uc28.md` | Decisão do assistente sob delegação; reversível |
| Versionamento | Commits locais, sem push | Confirmado pela estudante |

## 2. Tabela real da classe `Event` (lida em 2026-12-01)

| Atributo | Tipo | Obrigatório | Identificador | Validação hoje | Alterável no UC28 | Retornado |
|---|---|---|---|---|---|---|
| `eventId` | string UUID | Sim | Sim | `uuid` no banco | Não | Sim |
| `name` | string | Sim | Não | `@IsString`, `@IsNotEmpty`, `trim` → `422` | **Sim** | Sim |
| `status` | `EventStatus` (privado, `getStatus()`) | Sim | Não | enum | Não (transições) | Sim |
| `date` | Date \| null | Não | Não | — | Não (UC02/UC08) | Sim (pode ser `null`) |
| `location` | string \| null | Não | Não | — | Não (UC02/UC08) | Sim (pode ser `null`) |
| `budget` | number \| null | Não | Não | — | Não (UC02) | Não |
| `responsibles` | string[] | Não | Não | — | Não (UC02) | Não |
| `activities` | string[] | Não | Não | — | Não (UC02) | Não |
| `createdAt` | Date | Sim | Não | — | Não | Não |
| `updatedAt` | Date (privado, `getUpdatedAt()`) | Sim | Não | — | Não (atualizado pelo domínio) | Não |
| `deletedAt` | Date \| null | Não | Não | — | Não | Não |

## 3. Mapa de fontes

Igual ao do UC27 (`../uc27-buscar-evento/00-uc-referencia.md`, seção 2), acrescido de: `docs/planejamento/uc27-buscar-evento/` (contrato de `GET /events/:eventId`) e `docs/prompts/casos-de-uso/uc28-alterar-evento/uc-alterar-cobertura-real.md` (modelos de ADR e tabela de cobertura). ADR-001 já é citada como "monólito em camadas" em `docs/analises/01-analise-arquitetural.md` e `05-blueprint-primeiro-slice.md`; as novas ADRs começam em **ADR-002**.
