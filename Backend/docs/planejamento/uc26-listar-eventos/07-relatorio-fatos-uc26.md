# UC26 — Relatório de fatos da Etapa 2

Em 2026-11-24 foi implementado `GET /events` conforme a especificação aprovada. A consulta é pública, somente leitura, inclui apenas eventos atualmente `published` sem exclusão lógica, admite datas passadas, filtra opcionalmente por nome e aplica a ordenação e paginação aprovadas. A resposta contém o envelope de paginação e, por item, somente `eventId`, `name`, `status`, `date` e `location`.

A porta do repositório, o serviço, os adaptadores em memória e TypeORM, DTOs, mapper e controller foram ampliados. O TypeORM consulta o schema existente; não foram alterados entidade, migration ou arquitetura de persistência. A inconsistência de `date`/`location` nulos em qualquer evento elegível e falhas técnicas produzem resposta HTTP 500 genérica.

Os 14 critérios têm teste rastreável na matriz `05-matriz-evidencias-uc26.md`. Build e lint passaram; 33 testes unitários/HTTP, 4 de integração PostgreSQL isolado e 18 E2E em memória foram aprovados. O script somente leitura passou 15/15 e detectou corretamente uma URL inalcançável (exit code 1). Após autorização, o script containerizado completo passou 35/35, e `--durability` passou 38/38; a linha completa do evento criado foi idêntica após reiniciar somente a API.

O contêiner inicialmente ativo estava desatualizado e respondia 404 para `GET /events`. A imagem foi reconstruída a partir do workspace atual (`docker compose build api`, incluindo `pnpm build`) e somente `api` foi recriada; a rota passou a responder 200. O PostgreSQL não foi reiniciado, permaneceu saudável e manteve o horário de início.

O banco de desenvolvimento continha zero eventos publicados antes e depois das verificações. Cada execução completa inseriu um registro `planning` (IDs `34fc8c99-e0e3-484b-882e-53316e63b63c` e `1d2d8722-a5d7-41c3-a592-6cb396583c60`); ambos foram confirmados no banco e nenhum registro existente foi modificado ou excluído. Assim, o comportamento da lista vazia foi observado no contêiner real; o retorno de eventos publicados permanece comprovado pelas fixtures isoladas de integração e E2E, não por dados de desenvolvimento. UC02 não foi implementado.

Na finalização documental, PyYAML validou `batch-report.yaml` e `checkpoints/tasks-to-impl.yaml` como YAML válido, ambos com objeto-mapeamento no nível superior (exit code 0). Essa validação não repetiu build, lint, testes ou script operacional.

Não houve migration, Issue, PR, commit, push ou merge. Os sete itens de planejamento do GitHub continuam somente propostas. Nenhum número remoto foi criado.

O branch existente é `feature/uc26-listar-eventos`. As alterações e artefatos estão somente no worktree local, sem stage. O roteiro `06-roteiro-conclusao-uc26.md` contém as ações restantes.
