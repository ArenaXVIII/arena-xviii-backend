# Verificacao HTTP containerizada - UC02, UC03, UC04, UC05, UC06, UC07, UC08, UC09, UC10, UC11, UC26, UC27 e UC28

## Finalidade

Esta colecao verifica a API ARENA XVIII em execucao na porta publicada `3000`. Os arquivos `.http` permitem inspecao manual com a extensao REST Client e nao fazem assercoes.

## Pre-requisitos

- Docker Engine e Docker Compose disponiveis.
- Bash com `curl`, `iconv`, `base64` e `tr`.
- No Windows/WSL, `powershell.exe` disponivel para os comandos Docker Compose.
- Serviço `api` e banco `postgres` ativos.
- Migrations `CreateEventsTable1794873600000`,
  `AddTicketSalesToEvents1796342400000` (revisao do UC04 em 2026-12-01),
  `AddRescheduleReasonToEvents1796428800000` (UC08),
  `AddCancellationReasonToEvents1796515200000` (UC09) e
  `CreateTicketsTable1796601600000` (UC05) e
  `CreateEventTasksTable1796688000000` (UC07) e
  `AddFinancialClosingToEvents1796774400000` (UC11) aplicadas. Sem elas, a checagem
  "nenhuma migration pendente" do modo completo falha.
- UC10 nao adiciona migration: o status `held` ja existe no enum persistido.

```bash
docker compose up -d --build api
docker compose ps
```

## Conteudo

| Arquivo | Uso |
|---|---|
| `00-smoke.http` | Sanidade da API e rota inexistente |
| `01-events-divulgar-evento.http` | Contrato de cadastro usado pelo fluxo UC03 |
| `02-apoio.http` | Verificacao de divulgacao sem dados previamente preparados |
| `03-events-listar-eventos.http` | Listagem publica do UC26, filtros e validacao de query |
| `04-events-buscar-evento.http` | Busca publica por identificador do UC27 (somente GET) |
| `05-events-alterar-evento.http` | Erros da alteracao do UC28 (nao gravam) |
| `06-events-definir-planejamento.http` | Erros da definicao de planejamento do UC02 (nao gravam) |
| `07-events-iniciar-vendas.http` | Erros do inicio de vendas do UC04 (nao gravam) |
| `08-events-remarcar-evento.http` | Erros da remarcacao do UC08 (nao gravam) |
| `09-events-cancelar-evento.http` | Erros do cancelamento do UC09 (nao gravam) |
| `10-events-registrar-realizacao.http` | Erros do registro da realizacao do UC10 (nao gravam) |
| `11-events-registrar-inscricao.http` | Erros do registro de ingresso do UC05 (nao gravam) |
| `12-events-confirmar-inscricao.http` | Erros da confirmacao do UC06 (nao confirmam ingressos) |
| `13-events-acompanhar-tarefas.http` | Validacoes sem gravar tarefas do UC07 |
| `14-events-fechamento-financeiro.http` | Validacoes sem fechar evento do UC11 |
| `run-checks.sh` | Assercoes automatizadas UC03/UC05/UC06/UC07/UC10/UC11/UC26/UC27/UC28 e durabilidade |

### Verificacao do UC09

```bash
bash http-rest-client/containerizado/run-checks.sh --uc09-readonly
```

Envia `PATCH /events/:eventId/cancel` para `eventId` nao UUID (`400`), evento
inexistente (`404`) e motivo nao string (`400`). No modo completo, tambem tenta
cancelar o evento criado pelo script, que esta `planned` (`409`): nada e gravado.

### Verificacao do UC10

```bash
bash http-rest-client/containerizado/run-checks.sh --uc10-readonly
```

Envia `PATCH /events/:eventId/held` para `eventId` nao UUID (`400`) e evento
inexistente (`404`). No modo completo, tambem tenta registrar como realizado o
evento criado pelo script, que esta `planned` (`409`): nada e gravado.

### Verificacao do UC05

```bash
bash http-rest-client/containerizado/run-checks.sh --uc05-readonly
```

Envia `POST /events/:eventId/tickets` para `eventId` nao UUID (`400`), evento
inexistente (`404`) e e-mail invalido (`400`). No modo completo, tambem tenta
registrar ingresso no evento criado pelo script, que esta `planned` (`409`):
nada e gravado.

### Verificacao do UC06

```bash
bash http-rest-client/containerizado/run-checks.sh --uc06-readonly
```

Envia `PATCH /events/:eventId/tickets/:ticketId/confirm` para identificadores
invalidos (`400`) e ingresso inexistente (`404`). Nenhum ingresso e confirmado.

### Verificacao do UC07

```bash
bash http-rest-client/containerizado/run-checks.sh --uc07-readonly
```

Envia somente requisicoes que nao gravam: identificador invalido (`400`),
tipo de descricao invalido (`400`) e evento inexistente (`404`). No modo
completo, o evento criado pelo proprio script permanece em `planned`; criar,
listar ou concluir tarefa para ele retorna `409`.

### Verificacao do UC11

```bash
bash http-rest-client/containerizado/run-checks.sh --uc11-readonly
```

Envia somente requisicoes que nao gravam: `eventId` invalido (`400`), evento
inexistente (`404`) e despesas com tipo invalido (`400`). No modo completo,
depois do UC09, o evento criado pelo script ainda esta `planned`; tentar fechar
financeiramente retorna `409`, sem gravar o fechamento.

### Verificacao do UC08

```bash
bash http-rest-client/containerizado/run-checks.sh --uc08-readonly
```

Envia `PATCH /events/:eventId/reschedule` para `eventId` nao UUID (`400`),
evento inexistente (`404`) e motivo nao string (`400`). No modo completo, tambem
tenta remarcar o evento criado pelo script, que esta `planned` (`409`): nada e
gravado.

### Verificacao do UC04

```bash
bash http-rest-client/containerizado/run-checks.sh --uc04-readonly
```

Envia `PATCH /events/:eventId/start-sales` para `eventId` nao UUID (`400`),
evento inexistente (`404`), preco nao numerico (`400`) e prazo invalido (`400`).
Desde a revisao de 2026-12-01 o corpo exige `ticketPrice` e `salesDeadline`. No modo completo, tambem tenta iniciar vendas do evento
criado pelo script, que esta `planned` e nao divulgado (`409`): nada e gravado. O
script nao divulga eventos no banco de desenvolvimento.

### Verificacao do UC02

```bash
bash http-rest-client/containerizado/run-checks.sh --uc02-readonly
```

Envia apenas `PUT /events/:eventId/planning` que falham antes de gravar:
`eventId` nao UUID (`400`), evento inexistente (`404`), data invalida (`400`) e
orcamento nao numerico (`400`). No modo completo, depois do UC28, o script tambem
planeja o evento que ele mesmo criou: campos ausentes (`422`), planejamento
completo (`200`, o evento passa a `planned`) e repeticao (`409`). Isso **grava** no
banco de desenvolvimento.

### Verificacao do UC28

```bash
bash http-rest-client/containerizado/run-checks.sh --uc28-readonly
```

O modo `--uc28-readonly` envia apenas `PATCH` que falham antes de gravar: `eventId`
nao UUID (`400`), evento inexistente (`404`) e nome ausente, vazio ou nao string
(`400`). No modo completo, depois da durabilidade, o script tambem altera o nome do
evento `planning` que ele mesmo criou: nome so com espacos (`422`) e alteracao valida
(`200`, com `trim` e `status` inalterado). Essa alteracao **grava** no banco de
desenvolvimento.

### Verificacao somente leitura do UC27

```bash
bash http-rest-client/containerizado/run-checks.sh --uc27-readonly
```

Envia somente `GET`: UUID sem evento (`404`), identificador nao UUID (`400`),
a antiga rota `/events/rota-inexistente-uc26` (agora `400`, CA-UC27-09) e uma rota
aninhada inexistente (`404`). As mesmas checagens rodam no modo completo. O `200`
de um evento `published` nao e verificado contra a API real porque o banco de
desenvolvimento nao tem eventos divulgados; a prova fica nos testes E2E e PostgreSQL.

### Verificacao somente leitura do UC26

Para validar apenas a listagem e seus parametros contra uma API ja iniciada, sem
consultar Docker, gravar no banco ou reiniciar servicos:

```bash
bash http-rest-client/containerizado/run-checks.sh --uc26-readonly
```

O modo envia somente `GET` para `/events`, `?limit=100`, parametros invalidos,
pagina alem do fim e rota inexistente. Ele verifica o envelope, os campos exatos
dos itens quando houver resultados, a ausencia de `campoExtra` e os status
esperados. Se nao houver eventos publicados, a verificacao do formato de item
permanece sem fixture concreta; os testes E2E e de integracao cobrem esse caso
com eventos publicados isolados.

Contrato UC26: `GET /events?page=1&limit=20&name=<trecho>` retorna
`items`, `page`, `limit` e `total`. Cada item contem somente `eventId`, `name`,
`status`, `date` e `location`. Sao listados eventos atualmente `published` ou
`in_organization` (alteracao de 2026-12-01) e
nao removidos logicamente, em ordem de data crescente e `eventId` crescente;
`name` e uma busca parcial sem diferenca entre maiusculas/minusculas. O limite
maximo e 100. Parametros invalidos retornam 400; falhas de leitura ou dados
elegiveis inconsistentes retornam 500 generico.

## Verificacao automatizada

No Git Bash ou Bash disponivel no Windows:

```bash
bash http-rest-client/containerizado/run-checks.sh
bash http-rest-client/containerizado/run-checks.sh --durability
BASE_URL=http://localhost:9 bash http-rest-client/containerizado/run-checks.sh
```

O script usa `BASE_URL` para alterar o endereco apenas em verificacoes controladas.
Ao iniciar o Bash via PowerShell/WSL, defina `BASE_URL` dentro do comando Bash; variaveis definidas somente no PowerShell do Windows podem nao ser propagadas ao WSL.

```bash
# executar no Bash, a partir da raiz do repositorio
BASE_URL=http://localhost:9 bash http-rest-client/containerizado/run-checks.sh
```

Se o Bash for WSL e `localhost` nao alcançar a API que esta no Windows, use o
gateway Windows exibido por `ip route show default` no valor de `BASE_URL`,
definindo-o dentro do comando Bash.

O modo completo sem argumento e o modo `--durability` mantem as verificacoes do
UC03 e gravam um evento de cadastro no banco de desenvolvimento. `--durability`
reinicia somente o contêiner `api`. Execute esses modos apenas com autorizacao
expressa para gravacao/reinicio; `--ucNN-readonly` nao realiza essas operacoes.

O helper de persistencia le `POSTGRES_USER` e `POSTGRES_DB` do container `postgres`, consulta apenas o `eventId` criado pela propria execucao e compara o JSON completo da linha antes/depois do restart. O corpo HTTP de cadastro valida os campos `eventId`, `status`, `createdAt` e `message`, e rejeita propriedades extras.

## Dados gravados

Cada execucao normal grava no máximo um evento via `POST /events`. A execução com `--durability` pode gravar até um evento adicional. Os registros não são removidos.

O script não usa `down`, `down -v`, remocao de volumes ou prune. O modo completo
nao reinicia PostgreSQL, nao aplica migrations e nao acessa o banco de testes.
O modo `--uc26-readonly` nao chama Docker e nao acessa nenhum banco diretamente.
A API pode fazer leituras normais no armazenamento configurado; o modo nao envia
operacoes de escrita.

## Consulta SQL manual

Use o `eventId` devolvido pelo cadastro válido:

```bash
docker compose exec -T postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

Exemplo:

```sql
SELECT "eventId", "name", "status", "createdAt", "updatedAt"
FROM "events"
WHERE "eventId" = 'UUID-RETORNADO';
```

Repita somente o resultado antes e depois de `docker compose restart api`. O mesmo registro e os mesmos atributos devem permanecer.

## Limitacoes

Cenários de divulgação bem-sucedida dependem de um evento previamente planejado com todos os campos exigidos pela RN01. Como o cadastro cria evento em `planning`, estes cenários não são inventados no script. Testes E2E não são executados sem banco isolado confirmado.
