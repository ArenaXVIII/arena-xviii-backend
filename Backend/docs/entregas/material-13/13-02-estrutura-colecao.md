# 13-02 - Estrutura da colecao

## Arquivos criados

```text
http-rest-client/
├── tests/hello-world.http
├── events/
│   ├── uc02-definir-planejamento/
│   │   └── test-scenarios.http
│   ├── uc03-divulgar-evento/
│   │   ├── events-controller.http
│   │   └── test-scenarios.http
│   ├── uc04-iniciar-vendas/
│   │   └── test-scenarios.http
│   ├── uc05-registrar-inscricao/
│   │   └── test-scenarios.http
│   ├── uc06-confirmar-inscricao/
│   │   └── test-scenarios.http
│   ├── uc07-acompanhar-tarefas/
│   │   └── test-scenarios.http
│   ├── uc08-remarcar-evento/
│   │   └── test-scenarios.http
│   ├── uc09-cancelar-evento/
│   │   └── test-scenarios.http
│   ├── uc10-registrar-realizacao/
│   │   └── test-scenarios.http
│   ├── uc11-fechamento-financeiro/
│   │   └── test-scenarios.http
│   ├── uc26-listar-eventos/
│   │   ├── events-controller.http
│   │   └── test-scenarios.http
│   ├── uc27-buscar-evento/
│   │   ├── events-controller.http
│   │   └── test-scenarios.http
│   └── uc28-alterar-evento/
│       ├── events-controller.http
│       └── test-scenarios.http
└── containerizado/
    ├── 00-smoke.http
    ├── 01-events-divulgar-evento.http
    ├── 02-apoio.http
    ├── 03-events-listar-eventos.http
    ├── 04-events-buscar-evento.http
    ├── 05-events-alterar-evento.http
    ├── 06-events-definir-planejamento.http
    ├── 07-events-iniciar-vendas.http
    ├── 08-events-remarcar-evento.http
    ├── 09-events-cancelar-evento.http
    ├── 10-events-registrar-realizacao.http
    ├── 11-events-registrar-inscricao.http
    ├── 12-events-confirmar-inscricao.http
    ├── 13-events-acompanhar-tarefas.http
    ├── 14-events-fechamento-financeiro.http
    ├── README.md
    └── run-checks.sh
```

## Convenções

- Todos os arquivos HTTP usam `@baseUrl = http://localhost:3000`.
- Cada requisição possui um título com o status esperado.
- Os arquivos `.http` são documentação manual e não fazem asserções.
- O encadeamento `# @name criarEvento` foi criado no cenário containerizado.
- Nenhuma credencial foi versionada.
- A coleção agora contém 35 arquivos, incluindo 33 `.http`; todos os arquivos `.http` declaram a base `http://localhost:3000` e cada requisição possui título com status esperado.
- Os arquivos preexistentes do UC03 foram movidos sem alteração textual para `events/uc03-divulgar-evento/`, sem stage; o UC26 tem uma subpasta própria.
- O cenário containerizado `03-events-listar-eventos.http` e a opção somente leitura `run-checks.sh --uc26-readonly` exercitam o contrato de GET sem gravações. O UC27 acrescentou `04-events-buscar-evento.http` e `run-checks.sh --uc27-readonly`; o UC28, `05-events-alterar-evento.http` e `run-checks.sh --uc28-readonly`.
- O UC10 acrescentou `10-events-registrar-realizacao.http` e `run-checks.sh --uc10-readonly`; ambos verificam somente erros sem alterar dados.
- O UC05 acrescentou `11-events-registrar-inscricao.http` e `run-checks.sh --uc05-readonly`; ambos verificam somente erros sem criar ingressos.
- O UC06 acrescentou `12-events-confirmar-inscricao.http` e `run-checks.sh --uc06-readonly`; ambos verificam somente erros sem confirmar ingressos.
- O UC07 acrescentou `13-events-acompanhar-tarefas.http` e `run-checks.sh --uc07-readonly`; os cenarios containerizados nao criam, alteram ou removem tarefas.
- O UC11 acrescentou `14-events-fechamento-financeiro.http` e `run-checks.sh --uc11-readonly`; os cenarios verificam erros sem fechar eventos.
- `run-checks.sh` permanece com LF (`i/lf`, `w/lf`) e modo Git `100755`.
