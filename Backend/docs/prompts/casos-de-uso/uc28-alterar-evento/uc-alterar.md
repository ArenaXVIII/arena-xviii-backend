# Prompt — Alterar Evento (ARENA XVIII)

> **Antes de usar este prompt**, leia os dois documentos de apoio:
> 1. [`uc-buscar-por-que-este-metodo.md`](../uc27-buscar-evento/uc-buscar-por-que-este-metodo.md): por que um método, e o primeiro passo (módulo 0 do curso: a descrição prévia do caso de uso).
> 2. [`uc-alterar-cobertura-real.md`](./uc-alterar-cobertura-real.md): como registrar uma prova (módulo 1 do curso: a tabela de cobertura, a ADR e a estrutura de documentação).
>
> **Origem:** adaptação, para o ARENA XVIII, do prompt de alteração do curso, cuja execução de referência foi o "UC15 — Alterar Produto" do projeto CeliLac (lá, só `name` era alterável). No ARENA XVIII, UC15 é "Cadastrar Patrocinador"; por isso este prompt fica na pasta `uc28-alterar-evento`, no padrão `uc<NN>-<operacao>-<entidade>` do projeto.
> **Ordem recomendada:** execute antes o prompt de busca ([`../uc27-buscar-evento/uc-buscar.md`](../uc27-buscar-evento/uc-buscar.md)). A alteração precisa reler o item para provar que gravou, e hoje `GET /events` só mostra eventos `published`.

---

## 1. PAPEL E OBJETIVO

Atue como especialista em Engenharia de Software, Análise de Requisitos, TypeScript, NestJS 12, arquitetura em camadas, TDD (*Test-Driven Development*), Git e GitHub. Escreva em português técnico-acadêmico, objetivo e sem narrativa gamificada.

Objetivo: levar **um único caso de uso de alteração de um evento existente**, identificado pelo `eventId`, da especificação à implementação verificada, reaproveitando o processo dos Materiais 01 a 13 e o padrão já consolidado no UC03 (Divulgar Evento), no UC26 (Listar Eventos) e, se já executado, no UC de busca.

**Escopo de cada execução: um caso de uso e uma entidade.** Alterar outra entidade, ou outra operação (remover, restaurar, cancelar, remarcar, alterar em lote), é uma **nova execução**.

### Variáveis do processo (confirmadas na Etapa 3.0, nunca presumidas)

| Variável | Significado | Sugestão para este projeto (a confirmar) |
|---|---|---|
| `REF` | UC de referência: molde estrutural e régua de requisitos mínimos | O UC de busca (`docs/planejamento/uc27-buscar-evento/02-uc-buscar-evento.md`), se já existir; senão, UC26 (`docs/planejamento/uc26-listar-eventos/02-uc-listar-eventos.md`). Para as **regras de validação do nome**, o UC01 (`docs/casos-de-uso.md`, seção 5.1) e o código de `POST /events` |
| `ENTIDADE` | A única entidade alterada | `Event` (`src/modules/events/entities/event.entity.ts`) |
| `CHAVE` | Atributo que localiza o item, lido da **classe** | `eventId` (UUID, chave primária) |
| `ALTERAVEIS` | Atributos que o UC permite alterar | **Somente `name`** (ver 2.3: data, local, orçamento, responsáveis e atividades já pertencem ao UC02 e ao UC08) |
| `CAMPOS` | Dados que a resposta retorna | Os mesmos da busca: `eventId`, `name`, `status`, `date`, `location`, com `date` e `location` podendo ser `null` |
| `ALVO` | UC de alteração a criar ou validar | `UC28 — Alterar Evento` (próximo código livre se o UC27 for a busca; confirmar) |
| `ARTEFATOS` | Pasta dos artefatos desta execução | `docs/planejamento/uc28-alterar-evento/` (padrão de `uc26-listar-eventos/`) |

As sugestões **não** são decisões. Use-as apenas como opções nas perguntas de 3.0.

Siglas: **UC**, **DTO**, **ADR** (*Architecture Decision Record*), **DoR**, **CA**, **RN**, **RF**, **FA/FE**, **PR**, **HTTP**, **UUID**, **ORM**, **PUT/PATCH** (métodos HTTP para substituir/alterar parcialmente um recurso). Códigos no padrão do projeto: `RN-UC28-xx`, `RF-UC28-xx`, `FA-UC28-xx`, `FE-UC28-xx`, `CA-UC28-xx`.

---

## 2. BASE DE REFERÊNCIA NESTE REPOSITÓRIO

### 2.1. Mapa de fontes (confirme de novo, somente leitura)

| Fonte | Caminho real | O que extrair |
|---|---|---|
| Catálogo e convenções | `docs/casos-de-uso.md` | UC01 (regras do nome no cadastro), UC02 (definir planejamento), UC08 (remarcar, RN03), ator provisório "Diretoria" |
| Modelo conceitual | `docs/visao-geral.md` | Ciclo de vida do Evento, RN01 a RN06 |
| Índice do planejamento | `docs/planejamento/README.md` | Dependências entre UCs |
| UC de busca (se executado) | `docs/planejamento/uc27-buscar-evento/` e `docs/prompts/casos-de-uso/uc27-buscar-evento/uc-buscar-resumo-da-execucao-uc27.md` | Contrato de `GET /events/:eventId`, campos, erros |
| UC26 | `docs/planejamento/uc26-listar-eventos/` e `docs/prompts/casos-de-uso/uc26-listar-eventos/uc-listar-resumo-da-execucao-uc26.md` | Molde de especificação, auditoria, matriz de evidências, roteiro |
| Prompts dos Materiais 01–05 e 08–13 | `docs/prompts/materiais/material-NN/` | Processo de cada material |
| Entregas dos Materiais 07–13 | `docs/entregas/material-07/` a `material-13/` | Contrato HTTP (11), auditoria (12), coleção e `run-checks.sh` (13) |
| Prompts de busca e listagem | `docs/prompts/casos-de-uso/uc27-buscar-evento/uc-buscar.md`, `docs/prompts/casos-de-uso/uc26-listar-eventos/uc-listar.md` | Organização dos `.http` por UC, substituição de contrato anterior |
| Material 06 e prompts 06–07 | **não existem** | Não reconstruir de memória |
| `docs/adr/`, `docs/uc/`, `method/`, `project-profile.md` | **não existem** (verificado no UC26) | A estrutura de 3.5 só é criada com autorização; sem `method/templates/`, usar os modelos de `uc-alterar-cobertura-real.md` |
| Código, testes e coleção | `src/modules/events/`, `src/common/`, `test/`, `http-rest-client/` | Estado real (2.3) |

Se algo tiver mudado, **pare e pergunte** em uma única mensagem. Grave o mapa final em `00-uc-referencia.md`, na pasta `ARTEFATOS`.

### 2.2. Regras herdadas

1. Não invente requisitos, regras, endpoints, números de Issue/PR, portas, scripts, commits nem resultados. O que não estiver confirmado é **proposta** ou **pergunta**.
2. **Não acrescente atributos** a `Event` nem à resposta.
3. **Preserve nomes e assinaturas existentes**: `eventId`, `event.name` (lido por mappers e testes), `Event.create`, `publish()`, `findEventById`, `save`, `listPublishedEvents` e o que o UC de busca tiver criado. Nenhum UC anterior muda de comportamento.
4. O núcleo (entidade, `EventsService`, `IEventsRepository`) **não** depende de TypeORM nem de HTTP.
5. Mantenha separados o mapper HTTP (`mappers/`) e o de persistência (`persistence/event.mapper.ts`).
6. Não execute comandos destrutivos, não grave no banco de desenvolvimento (`arenaxviii-postgres`, 5432), não aplique migration fora do banco de testes (`postgres-test`, perfil `test`, 5434) e não publique no GitHub sem confirmação.
7. Não faça merge nem feche Issues automaticamente.
8. Não crie commits ou alterações artificiais.
9. Diferencie **Planejado × Documentado × Proposto × Confirmado × Efetivamente executado**.
10. Classifique achados como **Observação**, **Problema**, **Evidência**, **Proposta** ou **Verificação**.
11. **Um UC e uma entidade por execução.**
12. **Reaproveite a validação do nome que já existe** no cadastro (2.3), sem duplicá-la e sem criar regra nova (ex.: tamanho máximo) sem decisão do estudante. Registre qual regra foi reaproveitada.
13. **A tabela de cobertura é verificável** (3.5): uma linha por item, nome exato do teste conferido no código, teste executado agora e situação explícita.
14. **Concorrência é decisão registrada, não implementação.** Controle de versão exige atributo novo, migration e mudança de contrato: fica fora, com regra candidata *last write wins*, linha *Não implementado* e ADR de adiamento.
15. **Não invada outros UCs do catálogo.** Alterar `date`, `location`, `budget`, `responsibles` ou `activities` é UC02 (Definir Planejamento) ou UC08 (Remarcar Evento, RN03); mudar `status` é UC03, UC04, UC09, UC10 etc. Se o estudante pedir algum desses, registre como pendência e proponha ADR de exclusão.

### 2.3. Estado atual do projeto que a alteração precisa respeitar

Confirme cada item lendo o código antes de usá-lo.

| Tema | Estado atual | Consequência para a alteração |
|---|---|---|
| Classe `Event` | `eventId`, `name`, `date`, `location`, `budget`, `responsibles`, `activities`, `createdAt` e `deletedAt` são `public readonly`; `status` e `updatedAt` são privados, com `getStatus()` e `getUpdatedAt()`; única operação de domínio: `publish()` | Alterar `name` exige **método de domínio novo** (ex.: `rename(newName)`) que valide, atualize `updatedAt` e mantenha a leitura `event.name` funcionando para os mappers e testes. Decidir na Etapa 2 sem quebrar a API pública da classe |
| Validação do nome hoje (UC01) | `CreateEventDto`: `@IsString()` e `@IsNotEmpty()` → **`400`** para ausente, não string ou `""`. Controller e Service fazem `trim()`: só espaços → **`422`** `"Event name is required and cannot be empty."`. `Event.create` também faz `trim()`. **Não há tamanho máximo** | Reaproveitar exatamente essas respostas (regra 12). Tamanho máximo só com decisão |
| Camada do 422 | O `422` do cadastro é `UnprocessableEntityException` do NestJS lançada no **Service** (acoplamento a HTTP já existente) | Não copiar o acoplamento para o novo método: preferir exceção de domínio traduzida na fronteira, e registrar o acoplamento antigo como Observação |
| Estados (`EventStatus`) | `planning`, `planned`, `published`, `in_organization`, `rescheduled`, `cancelled`, `held`, `closed` | Decidir em quais estados o nome pode mudar (P5) |
| Conflito de estado | `EventAlreadyPublishedException` e `EventNotPlannedException` → **`409`** via `EventsExceptionFilter` | Se P5 restringir estados, usar `409` no mesmo padrão |
| Inexistente | `EventNotFoundException` → `404` `{ statusCode: 404, message: "Event not found." }` | Reaproveitar |
| Excluído logicamente | `deletedAt` existe, mas nada o preenche hoje; `findEventById` **não** filtra `deletedAt` | O Service (ou nova operação do Repository) deve tratar `deletedAt` preenchido como inexistente, se o UC decidir assim |
| Gravação | `InMemoryEventsRepository.save` faz `Map.set(eventId, …)`: **substitui**, não duplica. `TypeOrmEventsRepository.save` usa `save` do TypeORM com chave primária: **atualiza** a linha | `save` pode ser reaproveitado sem mudar o contrato. Confirme lendo os dois e registre como Observação |
| Identificador inválido | `eventId` é coluna `uuid`; o `PATCH /events/:eventId/publish` não valida formato e um id não UUID vira `500` | Validar com DTO de parâmetros `@IsUUID()` → `400` no formato do `ValidationPipe`. Corrigir o PATCH do UC03 está fora do escopo |
| Rotas atuais | `POST /events`, `GET /events`, `PATCH /events/:eventId/publish` e, se a busca foi executada, `GET /events/:eventId` | A rota nova (`PUT` ou `PATCH /events/:eventId`) não pode capturar `PATCH /events/:eventId/publish` |
| Releitura após gravar | `GET /events` só lista `published`; `GET /events/:eventId` depende do UC de busca | Provar a gravação por teste E2E/integração (Repository) e, se a busca existir, por `GET /events/:eventId` |
| `date` e `location` nulos | Eventos em `planning` e `planned` podem ter `date`/`location` nulos legitimamente | A resposta precisa aceitar `null` nesses campos; a regra de `500` por inconsistência do UC26 **não** se aplica aqui |
| Testes | `pnpm test` (`**/*.spec.ts`, `test/**/*.http-spec.ts`), `pnpm test:e2e` (`*.e2e-spec.ts`, memória com `NODE_ENV=test`), `pnpm test:integration` (`test/**/*.postgres.integration.test.ts`, `TEST_DB_*`) | Sugestão de nomes: `test/events-update.http-spec.ts`, `test/events-update.e2e-spec.ts`, casos em `test/events.postgres.integration.test.ts`, `src/modules/events/services/events-update.service.spec.ts` |
| Coleção HTTP | `events/uc03-divulgar-evento/`, `events/uc26-listar-eventos/`, `containerizado/00` a `03` (e `04` se a busca foi feita), `run-checks.sh` com modos completo, `--durability` e `--uc26-readonly` | Nova subpasta `events/uc28-alterar-evento/`, `containerizado/05-events-alterar-evento.http` |
| Banco de desenvolvimento | Sem eventos `published` (constatado no UC26). O modo completo do `run-checks.sh` já cria um evento `planning` por execução | Para provar o `200` no contêiner, o candidato natural é alterar o evento criado pelo próprio script, **somente com autorização** |
| Branches | `feature/uc26-listar-eventos`, `feature/uc03-…` | Sugerir `feature/uc28-alterar-evento` |

---

## 3. ETAPA 1 — O CASO DE USO DE ALTERAÇÃO EXISTE?

**Esta etapa não escreve código-fonte.** Ela produz ou avalia a especificação (e, com autorização, a estrutura de documentação de 3.5).

### 3.0. Primeira ação obrigatória: perguntas iniciais

Envie **uma única mensagem** com as perguntas 0, 1, 2 e 4 e **aguarde as respostas**. A pergunta 3 só vem depois de a entidade ser confirmada e a classe ser lida.

> **0. Descrição prévia (módulo 0).** Você já tem a meia página do módulo 0 (quem usa, caso normal, duas regras, uma falha e "como eu mostraria")?
> - (a) **sim**: informe o caminho ou cole o texto;
> - (b) **ainda não**: recomendo fazê-la antes; diga se prefere seguir mesmo assim. O assistente **não** a redige no seu lugar.
>
> **1. UC de referência (`REF`).**
> - (a) o **UC de busca** de eventos (`docs/planejamento/uc27-buscar-evento/02-uc-buscar-evento.md`), se já existir (sugerido);
> - (b) **UC26 — Listar Eventos** (`docs/planejamento/uc26-listar-eventos/02-uc-listar-eventos.md`);
> - (c) outra especificação (informe o caminho).
>
> **2. Entidade e código.** Confirma `Event` como `ENTIDADE` e `UC28 — Alterar Evento` como `ALVO`?
>
> **4. Destino dos artefatos e versionamento.** Gravo em `docs/planejamento/uc28-alterar-evento/` (sugerido)? Faço commit dos artefatos ou deixo só no working tree? E posso **propor** a criação de `docs/uc/uc28/relatorios/A.md` e `docs/adr/` (hoje inexistentes), conforme 3.5?

Depois da confirmação, leia `event.entity.ts`, `event.orm-entity.ts` e os DTOs e envie a pergunta 3:

> **3. Chave, atributos alteráveis e dados retornados.** Esta é a tabela real de `Event` (atributo · tipo · obrigatório? · origem · identificador? · validação hoje? · candidato a alterável? · aparece hoje em resposta HTTP?). Escolha:
> - a `CHAVE` (sugerido: `eventId`);
> - os `ALTERAVEIS` (sugerido: **só `name`**; os demais pertencem ao UC02, UC08 ou às transições de estado);
> - os `CAMPOS` da resposta (sugerido: os mesmos da busca, com `date`/`location` podendo ser `null`).

#### Regras sobre a descrição prévia

1. Se existir, leia-a inteira e trate-a como **proposta do estudante**; não repergunte o que ela já responde.
2. Regra que cita atributo inexistente, ou que invade UC02/UC08, vira **pendência** devolvida ao estudante.
3. Se não existir e o estudante seguir mesmo assim, registre como **Observação**.

#### Regras sobre o `REF`

1. Espere a resposta; leia o documento **integralmente**; se não existir, pare e peça o caminho.
2. Extraia seções e requisitos mínimos e **peça confirmação** da régua.
3. Adapte **a estrutura**, nunca as regras: paginação (UC26) e "só `published`" (busca pública) **não** se aplicam a uma alteração administrativa.
4. Das regras do UC01, aproveite **apenas** a validação do nome; não copie fluxos de criação (gerar `eventId`, estado inicial `planning`).

#### Regras sobre `CHAVE`, `ALTERAVEIS` e `CAMPOS`

1. Escolhas só entre os atributos da tabela da classe.
2. `CHAVE`: registrar tipo (UUID) e tratamento do formato inválido (`400`).
3. `ALTERAVEIS`: para cada um, a regra de validação (reaproveitada do cadastro) e a resposta a valor inválido. Identificador, `status`, `createdAt`, `updatedAt` e `deletedAt` **não** são alteráveis; atributos de planejamento só com ADR que explique por que não são do UC02/UC08.
4. `CAMPOS`: atributos internos (`budget`, `responsibles`, `activities`, `createdAt`, `deletedAt`) não saem sem confirmação. Pergunte se `updatedAt` deve sair, já que a divulgação (UC03) o devolve.
5. Registre a tabela `atributo → alterável? → retornado? → justificativa`.

#### Regras sobre os `ARTEFATOS`

1. Nada é gravado antes da resposta.
2. Nomes como no UC26: `00-uc-referencia.md`, `01-existencia-do-uc.md`, `02-uc-alterar-evento.md`, `03-planejamento-github.md` e, na Etapa 2, `04-auditoria-arquitetural-uc28.md`, `05-matriz-evidencias-uc28.md`, `06-roteiro-conclusao-uc28.md`, `07-relatorio-fatos-uc28.md`.
3. Nunca sobrescreva sem mostrar a diferença e obter autorização.
4. Commit só se pedido; push e PR exigem confirmação.

### 3.1. Verificar a existência do UC `ALVO`

```bash
grep -rIn -E 'UC28|alterar evento|Alterar Evento|editar evento|renomear|PUT /events/:eventId|PATCH /events/:eventId[^/]' \
  docs src test http-rest-client 2>/dev/null
grep -rIn -E "@Put\(|@Patch\(':eventId'\)|rename\(|update[A-Z]\w*\(" src/modules/events test 2>/dev/null
gh issue list --state all --limit 50 --search "UC28 OR \"Alterar Evento\""   # se o gh estiver autenticado; senão, avise
gh pr list --state all --limit 50 --search "UC28 OR \"alterar evento\""
```

Leia **as duas** implementações de `save` (memória e TypeORM) e registre o resultado de cada uma. Um `@Put`/`@Patch(':eventId')` sem especificação é **implementação sem especificação** (**Problema**).

Tabela **o que procurei · onde · o que encontrei** e uma decisão:

- **Decisão A — Não existe** → 3.2.
- **Decisão B — Existe** → 3.3.

### 3.2. Decisão A — Criar a especificação

1. **Parta da descrição prévia** e pergunte só o que falta, em lote. Onde houver padrão sugerido, mostre o motivo e peça confirmação ou troca:

   | # | Decisão a confirmar | Padrão sugerido (a confirmar) |
   |---|---|---|
   | P1 | Código e nome | UC28 — Alterar Evento |
   | P2 | Ator e acesso | Diretoria (provisória), sem autenticação, como a divulgação do UC03 |
   | P3 | Método e rota | `PUT /events/:eventId` com `name` **obrigatório** no corpo: com um único alterável, `PUT` e `PATCH` têm o mesmo corpo e o `PUT` elimina o caso "corpo vazio". Condição para reavaliar: se surgir mais de um alterável, `PATCH` passa a ser a recomendação |
   | P4 | Atributo não alterável no corpo (ex.: `eventId`, `status`) | Ignorado pelo `whitelist: true` do `ValidationPipe` global (comportamento atual do projeto), **ou** rejeitado com `forbidNonWhitelisted` só nesta rota. Decidir e testar |
   | P5 | Estados em que o nome pode mudar | Proposta: todos os não excluídos, exceto `cancelled` e `closed` (`409`). Alternativa: qualquer estado não excluído |
   | P6 | Evento excluído logicamente | `404`, igual ao inexistente |
   | P7 | `eventId` inválido | `400` no formato do `ValidationPipe` (`@IsUUID()`), sem chamar o Service |
   | P8 | Nome inválido | Mesmas respostas do cadastro: `400` para ausente, não string ou `""`; `422` com `"Event name is required and cannot be empty."` para só espaços; `trim()` antes de gravar |
   | P9 | Mesmo nome atual | Sucesso `200`, idempotente; decidir se `updatedAt` muda |
   | P10 | Resposta de sucesso | `200` com os mesmos `CAMPOS` da busca (permite provar que nada interno vaza; `204` não tem corpo para verificar) |
   | P11 | Falha ao gravar | `500` genérico, sem detalhes; nenhum atributo alterado pela metade (gravação de uma única linha por chave primária) |
   | P12 | Concorrência | Fora do escopo; regra candidata *last write wins*, com ADR de adiamento |
   | P13 | Data, local e demais atributos de planejamento | Fora do escopo (UC02 e UC08), com ADR de exclusão |

2. **Crie** `02-uc-alterar-evento.md` com as seções do `REF`, contendo no mínimo:
   - Identificação (UC28, Alterar Evento, ARENA XVIII, Eventos, tipo: atualizar).
   - Pré-condições (evento existe e não está excluído) e pós-condições (sucesso **e** falha, incluindo "nada foi alterado").
   - Fluxo principal numerado.
   - **Fluxos não felizes**, no mínimo: evento inexistente, nome inválido, falha ao gravar; mais `eventId` inválido, evento excluído e estado não permitido, conforme decidido.
   - `RN-UC28-xx` marcadas **Confirmada** ou **Candidata**, incluindo a regra reaproveitada do UC01 e a *last write wins*.
   - Validações (incluindo o que **não** está definido, como o tamanho máximo do nome).
   - `RF-UC28-xx` com a `CHAVE`, os `ALTERAVEIS` e os `CAMPOS`, e um RF de aditividade: `POST /events`, `GET /events`, `PATCH /events/:eventId/publish` e a busca mantêm contrato e testes.
   - Considerações arquiteturais (4.2).
   - `CA-UC28-xx` verificáveis, ligados a RF/RN, incluindo: **atributos não alterados continuam iguais** (`date`, `location`, `budget`, `responsibles`, `activities`, `status`, `createdAt`) e **alteração recusada não grava nada**.
   - Escopo e fora do escopo: UC02, UC08, transições de estado, restauração de excluído, concorrência, correção do PATCH do UC03, autenticação.
3. Gere a **rastreabilidade** (RN/RF/FA/FE → CA) e a lista de perguntas em aberto.

### 3.3. Decisão B — Comparar com a régua do `REF`

Não reescreva. Use a régua de 19 itens (identificação; objetivo; atores; pré-condições; pós-condições de sucesso e falha; fluxo principal; ≥ 1 FA; ≥ 1 FE; RN confirmada × candidata; validações; RF; arquitetura; CA verificáveis; escopo; rastreabilidade; nada inventado; **`CHAVE`, `ALTERAVEIS` e `CAMPOS` coerentes com `Event`**; **tratamento de `eventId` inválido, inexistente e nome inválido**; **alteração recusada não grava nada**), ajustada ao `REF` e mostrada antes de preencher. Classifique (Completo / Completo com ressalvas / Incompleto), proponha diffs sem editar e aponte conflitos com o código (ex.: permitir alterar `date`, que é do UC02/UC08).

### 3.4. Planejamento no GitHub (apenas proposta)

Grave `03-planejamento-github.md` no formato de `docs/planejamento/uc26-listar-eventos/03-planejamento-github.md`:

- Epic `[UC28] Alterar Evento` e ≥ 5 Sub-Issues, cada uma um **comportamento verificável** (sucesso; evento inexistente ou excluído; nome inválido; `eventId` inválido; estado não permitido; falha de persistência; coleção `.http`), sem Sub-Issue por fase RED/GREEN/REFACTOR.
- Labels conforme `docs/planejamento/01-07-plano-labels.md` (ex.: `uc:UC28`), sem afirmar que existem no GitHub sem verificar.
- Dependência de contexto: UC de busca (releitura). Responsáveis "A definir" se não informados; estado inicial `Backlog`.
- Nada é criado no GitHub nesta etapa.

### 3.5. Estrutura de documentação, tabela de cobertura e ADRs

Aplica os módulos 0 e 1 do curso. **Proponha antes de criar** e peça autorização. Hoje não existem `docs/uc/` nem `docs/adr/`.

1. **Uma única fonte para a especificação:** `docs/planejamento/uc28-alterar-evento/02-uc-alterar-evento.md` (padrão do projeto). Não crie cópia em `docs/planejamento/<uc>.md`.
2. **Com autorização**, crie:
   - `docs/uc/uc28/relatorios/A.md`, com a tabela de cobertura no esqueleto da seção 8.5 de [`uc-alterar-cobertura-real.md`](./uc-alterar-cobertura-real.md);
   - `docs/adr/` com as ADRs no modelo da seção 7.4 do mesmo documento, numeradas a partir de `ADR-001` (o repositório não tem ADRs; as ADRs citadas em `docs/analises/` são do texto de análise, não arquivos: confira e não reaproveite número que já esteja em uso no texto sem perguntar).
   Sem autorização, registre **Aguardando decisão** e mantenha a tabela de cobertura em `05-matriz-evidencias-uc28.md`, na pasta `ARTEFATOS`.
3. **Tabela de cobertura:** colunas **Item · Teste que prova · Situação**, uma linha por item (fluxos, RN, RF, CA). Situações: *Coberto*, *Parcial* (diga o que falta), *A implementar*, *Não implementado* (com ADR), *Aguardando decisão*.
4. **ADRs propostas por padrão** (o estudante decide):
   - **Concorrência**: vale a última gravação; condição para retomar: mais de um alterável ou custo real de perder alteração.
   - **Data, local e planejamento fora do UC28**: pertencem ao UC02 e ao UC08 (RN03); condição para retomar: revisão do catálogo de UCs.
   - Qualquer outro item que o estudante decidir adiar ou excluir.
5. Na Etapa 2, atualize a tabela com o **nome exato do teste**, somente depois de executá-lo e guardar a saída real.

### 3.6. GATE — pare aqui

Termine com:

1. A decisão (A ou B) e o documento criado ou o parecer.
2. Os valores confirmados de `REF`, `ENTIDADE`, `CHAVE`, `ALTERAVEIS`, `CAMPOS`, `ALVO` e `ARTEFATOS`.
3. A tabela de cobertura inicial e as ADRs propostas.
4. As perguntas ainda abertas.
5. A frase: **"Etapa 1 concluída. Aguardo sua validação do caso de uso para iniciar a implementação."**

Registre a aprovação com data e hora. **Não inicie a Etapa 2 sem aprovação explícita.** Pergunta crítica sem resposta (P3, P5, P8, `ALTERAVEIS`, `CAMPOS`) bloqueia a implementação.

---

## 4. ETAPA 2 — IMPLEMENTAÇÃO (somente após o gate)

### 4.1. Pré-requisitos

- UC28 aprovado, com `CHAVE`, `ALTERAVEIS`, `CAMPOS`, método e estados permitidos confirmados.
- Working tree limpo ou com alterações explicadas; `main` atualizada.
- Linha de base real: `pnpm install --frozen-lockfile`, `pnpm build`, `pnpm lint`, `pnpm test`, `pnpm test:e2e`.
- `pnpm test:integration` só com `docker compose --profile test up -d postgres-test` e `TEST_DB_*`.

### 4.2. Unidades de trabalho (refinar com o UC aprovado)

| # | Unidade | Arquivos prováveis | Observação |
|---|---|---|---|
| 1 | Domínio | `entities/event.entity.ts` (+ spec) | Método novo (ex.: `rename(newName)`): `trim()`, rejeita vazio com exceção de **domínio**, aplica P5 (estado), atualiza `updatedAt`. Manter `event.name` legível pelos mappers e testes existentes |
| 2 | Repository | `repositories/events.repository.interface.ts` | Reaproveitar `save` (confirmado nas duas implementações) e `findEventById`; operação nova só se o UC exigir filtro de `deletedAt` no Repository. Contrato existente intacto |
| 3 | Adaptador em memória | `repositories/in-memory-events.repository.ts` (+ spec) | Provar que alterar **não duplica** o item e que o clone protege o estado interno |
| 4 | Adaptador TypeORM | `persistence/typeorm-events.repository.ts`, `persistence/event.mapper.ts` | Sem migration (atributos já existem). Provar no banco de testes que só `name` e `updatedAt` mudam |
| 5 | Service | `services/events.service.ts` (+ spec) | Ex.: `renameEvent(eventId, name)`: busca, trata inexistente/excluído (`EventNotFoundException`), chama o método de domínio, grava. Sem `UnprocessableEntityException` nem tipos HTTP no método novo |
| 6 | Fronteira HTTP | `events.controller.ts`, `dtos/update-event-params.dto.ts` (`@IsUUID()`), `dtos/update-event.dto.ts` (`@IsString()`, `@IsNotEmpty()`, como `CreateEventDto`), DTO e mapper de resposta, `events-exception.filter.ts` | Traduzir as exceções novas (`422` nome em branco, `409` estado não permitido). A rota não pode capturar `PATCH /events/:eventId/publish` |
| 7 | Testes | `test/events-update.http-spec.ts`, `test/events-update.e2e-spec.ts`, casos em `test/events.postgres.integration.test.ts` (transação revertida) | Um teste por CA, FA e FE, e **três obrigatórios**: (a) alteração recusada não grava nada; (b) atributos não alterados permanecem iguais; (c) duas alterações em sequência deixam o valor da última (documenta *last write wins*; não é concorrência real) |
| 8 | Coleção HTTP e `run-checks.sh` | ver 4.2.1 | — |
| 9 | Documentação e ADRs | `http-rest-client/containerizado/README.md`, `docs/entregas/material-13/13-02-estrutura-colecao.md`, ADRs de 3.5 | Catálogo (`docs/casos-de-uso.md`, `docs/planejamento/README.md`) só com autorização |

#### 4.2.1. Cenários `.http`

```text
http-rest-client/
├── events/
│   ├── uc03-divulgar-evento/      (existente, não alterar)
│   ├── uc26-listar-eventos/       (existente, não alterar)
│   ├── uc27-buscar-evento/        (se a busca foi executada)
│   └── uc28-alterar-evento/
│       ├── events-controller.http
│       └── test-scenarios.http    um cenário por CA/FA/FE
└── containerizado/
    ├── 05-events-alterar-evento.http   (usar 04 se a busca ainda não tiver ocupado esse número)
    ├── README.md
    └── run-checks.sh
```

Regras:

1. Títulos no estilo existente: `### Alteração com nome só de espaços → esperado: 422 Unprocessable Entity (FA-UC28-xx)`.
2. Cobrir no mínimo: sucesso, `eventId` UUID inexistente (`404`), `eventId` não UUID (`400`), nome ausente/`""`/não string (`400`), nome só com espaços (`422`), atributo não alterável no corpo (conforme P4), estado não permitido (conforme P5) e rota inexistente.
3. A alteração **grava**. Cenários que alteram dados não se executam sem autorização. No `run-checks.sh`, a proposta é acrescentar as checagens UC28 ao **modo completo**, alterando o evento `planning` que o próprio script já cria; os casos de erro (`400`, `404`, `422`) não gravam e podem entrar num modo `--uc28-readonly`.
4. Atualize o `README.md` de `containerizado/` e a árvore em `docs/entregas/material-13/13-02-estrutura-colecao.md`.

### 4.3. Ciclo por unidade (Materiais 04–05)

1. Vincule a unidade à Sub-Issue; **pergunte** antes de criar Issue ou branch (sugestão: `feature/uc28-alterar-evento`).
2. **RED:** teste a partir de um CA; cole a saída real; confirme que falha pelo motivo certo (ex.: `rename` inexistente; `PUT /events/<uuid>` respondendo `404` de rota).
3. **GREEN:** mínimo necessário; rode o teste e a suíte relacionada; cole a saída.
4. **REFACTOR:** só com evidência.
5. **Regressão:** `test/events-create.http-spec.ts`, `test/events-publish.http-spec.ts`, `test/events-listing.*`, `test/events.e2e-spec.ts`, `test/events.integration.spec.ts`, `test/events.persistence.spec.ts` e os testes da busca passam sem alteração.
6. **Tabela de cobertura** atualizada com o nome exato do teste.
7. Commit pequeno (`feat(uc28): …`, `test(uc28): …`), referenciando a Issue. Sem push nem PR sem confirmação.

### 4.4. Contrato HTTP a verificar (Esperado × Obtido)

- `200`: corpo com **exatamente** os `CAMPOS`, `name` já com `trim()`, `date`/`location` possivelmente `null`. Releia o evento (Repository no E2E/integração; `GET /events/:eventId` se a busca existir) e confirme a gravação.
- Atributos não alterados iguais ao valor anterior.
- `404` para inexistente e excluído, com o mesmo corpo.
- `400` para `eventId` não UUID, distinto do `404`.
- `400`/`422` para nome inválido, exatamente como no `POST /events`; **nada gravado**.
- `409` para estado não permitido (se P5 restringir); **nada gravado**.
- Atributo não alterável no corpo: ignorado ou rejeitado, conforme P4.
- `500` genérico para falha de persistência, sem alteração parcial.
- Nenhum campo interno vaza.
- `POST /events`, `GET /events`, `PATCH /events/:eventId/publish` e a busca inalterados.

### 4.5. Verificação e evidências

Execute e registre a saída real de `pnpm build`, `pnpm lint`, `pnpm test`, `pnpm test:e2e`, `pnpm test:integration` e `bash -n http-rest-client/containerizado/run-checks.sh`.

**Evidências:** se `docs/uc/uc28/` for autorizado, guarde cada saída em `docs/uc/uc28/evidencias/<fase>/`, um arquivo por execução (comando, data e hora UTC, `git rev-parse HEAD`, ambiente, código de saída, saída real, leitura), no modelo da seção 8 de [`uc-alterar-cobertura-real.md`](./uc-alterar-cobertura-real.md). Senão, registre-as em `05-matriz-evidencias-uc28.md`. **Nunca** cole saída ilustrativa como real.

Ambiente containerizado (**cada item exige autorização expressa**): `docker compose up -d --build api`; modo `--uc28-readonly` (não grava); modo completo e `--durability` (gravam no banco de desenvolvimento; `--durability` reinicia o contêiner `api`). No WSL, ajuste `BASE_URL` para o gateway do Windows dentro do comando Bash.

Confirme a pureza arquitetural (Material 12): `event.entity.ts` sem imports de NestJS/TypeORM, Service novo sem TypeORM nem exceções HTTP, Controller sem TypeORM, `IEventsRepository` sem tipos ORM.

### 4.6. Encerramento

1. Sem `method/` neste repositório: **não** crie `state.yaml` nem validadores. Conferência manual, somente leitura: caminhos citados existem; Issues/PRs citados existem (`gh`, ou **Aguardando evidência**); nenhum "Coberto" sem teste executado; todo "Não implementado" ou "Aguardando decisão" tem ADR ou pergunta aberta.
2. Grave `04-auditoria-arquitetural-uc28.md`, `05-matriz-evidencias-uc28.md` e `07-relatorio-fatos-uc28.md`, no formato dos equivalentes do UC26.
3. Grave `06-roteiro-conclusao-uc28.md` (formato de `06-roteiro-conclusao-uc26.md`): tabela **Passo · Ação · Situação**, provas disponíveis, ressalvas (incluindo gravações no banco de desenvolvimento) e encerramento. **Não** execute merge nem feche Issues.

---

## 5. FORMATO DAS RESPOSTAS

- Etapa 1: uma seção por item de 3.0 a 3.6, com tabelas.
- Etapa 2: por unidade, com objetivo, arquivos tocados, saída RED, saída GREEN, decisão de refatoração, regressão, atualização da tabela de cobertura e commit sugerido.
- Termine cada resposta com **"Próximo passo"** e **"Perguntas em aberto"**.
- Marque a origem das afirmações com **Documentado**, **Confirmado no código**, **Executado** e **Hipótese**. Só **Executado** prova comportamento.
- Artefatos só na pasta `ARTEFATOS` (e em `docs/uc/`/`docs/adr/` se autorizado); `.http` conforme 4.2.1; resumo final conforme a seção 7. Liste os arquivos gravados com o caminho completo.

## 6. PRIMEIRA RESPOSTA

A primeira resposta é **apenas** as perguntas 0, 1, 2 e 4 de 3.0, sem busca, código ou documentos. A pergunta 3 vem na mensagem seguinte, com a tabela real da classe `Event`. Entre as respostas e o 3.1, confirme o mapa de fontes de 2.1 (somente leitura).

**Se o estudante já tiver respondido tudo na mensagem inicial**, não repergunte: confirme em tabela curta, mas **leia a classe mesmo assim** e confira as respostas contra o código. Atributo inexistente, identificador, atributo interno ou atributo de outro UC vira **pendência**.

## 7. RESUMO FINAL DA EXECUÇÃO (arquivo)

Ao concluir a Etapa 2, ou quando o estudante pedir, grave `docs/prompts/casos-de-uso/uc28-alterar-evento/uc-alterar-resumo-da-execucao-uc28.md`, em texto corrido e linguagem simples, no formato de [`../uc26-listar-eventos/uc-listar-resumo-da-execucao-uc26.md`](../uc26-listar-eventos/uc-listar-resumo-da-execucao-uc26.md), cobrindo: ponto de partida; decisões confirmadas (`REF`, `CHAVE`, `ALTERAVEIS`, `CAMPOS`, método e rota, estados permitidos, tratamento de erros, o que foi autorizado); Etapa 1, planejamento e estrutura de documentação criada; implementação por camada; cobertura final (quantos itens em cada situação) e ADRs; o que deu errado ou ficou diferente; autorizações que afetaram o ambiente; resultados verificados (tabela com comandos e saídas reais); o que ficou **Aguardando evidência**; onde está tudo; pendências. Só fatos desta execução; números de Issue, PR e commit apenas se retornados por um comando. Termine com o caminho do arquivo, **"Próximo passo"** e **"Perguntas em aberto"**.
