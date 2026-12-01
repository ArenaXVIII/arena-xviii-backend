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
│   ├── uc08-remarcar-evento/
│   │   └── test-scenarios.http
│   ├── uc09-cancelar-evento/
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
    ├── README.md
    └── run-checks.sh
```

## Convenções

- Todos os arquivos HTTP usam `@baseUrl = http://localhost:3000`.
- Cada requisição possui um título com o status esperado.
- Os arquivos `.http` são documentação manual e não fazem asserções.
- O encadeamento `# @name criarEvento` foi criado no cenário containerizado.
- Nenhuma credencial foi versionada.
- A coleção agora contém 11 arquivos, incluindo 9 `.http`; todos os arquivos `.http` declaram a base `http://localhost:3000` e cada requisição possui título com status esperado.
- Os arquivos preexistentes do UC03 foram movidos sem alteração textual para `events/uc03-divulgar-evento/`, sem stage; o UC26 tem uma subpasta própria.
- O cenário containerizado `03-events-listar-eventos.http` e a opção somente leitura `run-checks.sh --uc26-readonly` exercitam o contrato de GET sem gravações. O UC27 acrescentou `04-events-buscar-evento.http` e `run-checks.sh --uc27-readonly`; o UC28, `05-events-alterar-evento.http` e `run-checks.sh --uc28-readonly`.
- O bit executável existe no filesystem (`test -x` passou). O arquivo ainda não está no índice Git; portanto, o modo Git `100755` permanece não confirmado.
