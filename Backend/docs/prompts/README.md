# Prompts — índice

Prompts usados no ARENA XVIII, organizados em duas famílias.

## `materiais/` — prompts dos Materiais do curso

Um diretório por Material, no mesmo padrão de `docs/entregas/material-NN/`. Os Materiais 06 e 07 não têm prompt neste repositório.

| Material | Conteúdo |
|---|---|
| [material-01](./materiais/material-01/) | Planejamento da implementação a partir de casos de uso |
| [material-02](./materiais/material-02/) | Automação e configuração no GitHub |
| [material-03](./materiais/material-03/) | Organização da equipe e revisão de Issues |
| [material-04](./materiais/material-04/) | Desenvolvimento colaborativo: Git, TDD (RED) e Draft PR |
| [material-05](./materiais/material-05/) | Do teste RED à implementação GREEN |
| [material-08](./materiais/material-08/) | Verificação integrada e preparação para persistência real |
| [material-09](./materiais/material-09/) | Persistência real com PostgreSQL e TypeORM |
| [material-10](./materiais/material-10/) | Containerização com Docker Compose + guia de verificação |
| [material-11](./materiais/material-11/) | Contratos HTTP da API + guia de verificação |
| [material-12](./materiais/material-12/) | Auditoria arquitetural + guia de verificação + roteiro de conclusão |
| [material-13](./materiais/material-13/) | Coleção REST Client e `run-checks.sh` + guia de verificação |

## `casos-de-uso/` — um caso de uso por pasta

Cada pasta segue o padrão `uc<NN>-<operacao>-<entidade>`, o mesmo de `docs/planejamento/` e de `http-rest-client/events/`. Dentro dela ficam o prompt, os documentos de apoio e os resumos das execuções.

| Pasta | Caso de uso | Prompt | Apoio | Situação |
|---|---|---|---|---|
| [uc26-listar-eventos](./casos-de-uso/uc26-listar-eventos/) | UC26 — Listar Eventos | `uc-listar.md` | — | Executado (resumo `uc-listar-resumo-da-execucao-uc26.md`; o resumo UC13 é o exemplo do curso) |
| [uc27-buscar-evento](./casos-de-uso/uc27-buscar-evento/) | UC27 — Buscar Evento por Identificador (código proposto) | `uc-buscar.md` | `uc-buscar-por-que-este-metodo.md` (módulo 0) | Executado (resumo `uc-buscar-resumo-da-execucao-uc27.md`; integração PostgreSQL pendente) |
| [uc28-alterar-evento](./casos-de-uso/uc28-alterar-evento/) | UC28 — Alterar Evento (código proposto) | `uc-alterar.md` | `uc-alterar-cobertura-real.md` (módulo 1) | A executar, depois do UC27 |

Os códigos UC27 e UC28 são propostas: cada prompt pede a confirmação na primeira pergunta. Se o código mudar, renomeie a pasta.

Ordem sugerida: `uc-buscar-por-que-este-metodo.md` → `uc-buscar.md` → `uc-alterar-cobertura-real.md` → `uc-alterar.md`.

Os resumos de execução ficam na pasta do caso de uso (`<prompt>-resumo-da-execucao-uc<NN>.md`).
