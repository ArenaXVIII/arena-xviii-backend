# Prompt — primeira entrega do frontend ARENA XVIII

> **Objetivo:** preparar a aplicação React para o ARENA XVIII com rotas, telas iniciais e formulário de login visual. Esta entrega **não autentica**, não envia credenciais e não integra funcionalidades com o backend.

## Contexto confirmado

- O repositório contém `Backend/` e `Frontend/`; o projeto frontend fica em `Frontend/`.
- O frontend usa React, Vite e TypeScript, com Vitest, Testing Library e jsdom.
- O domínio do sistema é a gestão de eventos e recursos da Atlética XVIII de Março.
- O backend não oferece endpoint de autenticação confirmado. A listagem UC26 é pública, mas não será integrada nesta entrega.
- A aplicação usa a marca textual ARENA XVIII e a paleta aprovada: amarelo, preto, cinza e ciano.
- O estudante aprovou as rotas `/`, `/login`, `/dashboard`, `/events` e `/unauthorized`. A raiz deve direcionar a `/login`.

## Escopo

Incluído:

- layout compartilhado com marca e navegação entre Painel e Eventos;
- `/login`: campos E-mail e Senha, botão Entrar e aviso explícito de que autenticação será integrada depois;
- `/dashboard`: painel placeholder ligado ao domínio da atlética, sem métricas ou dados fictícios;
- `/events`: placeholder da futura área de eventos, sem requisição ou dados simulados;
- `/unauthorized`: tela informativa, sem proteção de rotas;
- endereço-base da API em configuração de ambiente de exemplo, sem cliente HTTP nem chamadas;
- testes de rotas, landmarks, formulário e ausência de envio de credenciais.

Fora do escopo: autenticação real, validação contra servidor, token, sessão, autorização, guardas de rota, integração HTTP, dados fictícios, operações de eventos e alterações em `Backend/`.

## Regras

1. Leia os arquivos atuais antes de editar; preserve mudanças alheias.
2. Siga o TDD do `uc-autenticar-testes-e-tdd.md`: teste RED válido, implementação mínima, GREEN e regressão.
3. Falha de importação, compilação ou configuração não é RED válido.
4. Não faça o botão de login simular sucesso. Ao submeter, impeça o envio e informe que a autenticação não está conectada.
5. Não proteja `/dashboard`, `/events` ou `/unauthorized`: não há autenticação nesta entrega.
6. Variáveis `VITE_*` são visíveis no navegador; nunca inclua segredos.
7. Não altere o backend, não modifique dados e não crie commits, branches ou PRs sem autorização.

## Etapas

### Etapa 1 — conferir requisitos e base

Confirme as rotas e o escopo aprovados acima contra os prompts complementares e os arquivos do frontend. Identifique qualquer divergência antes de implementar.

### Etapa 2 — rotas e telas iniciais

Implemente as rotas aprovadas, layout responsivo e acessível, placeholders explícitos para Painel e Eventos e o formulário visual sem envio. Configure apenas a URL-base pública de exemplo; não crie integração.

### Etapa 3 — verificar

Execute instalação congelada pelo lockfile, `pnpm test`, `pnpm lint` e `pnpm build`. Confira as rotas no navegador. Relate contagem, saídas reais e limites dos testes.

**Gate:** depois da verificação, pare e peça validação. A integração e as regras de negócio serão feitas em etapa futura.

## Formato das respostas

Separe **Executado**, **Confirmado no código**, **Placeholder** e **Pendente**. Liste os arquivos alterados, verificações reais e limites. Termine com uma única pergunta de validação.
