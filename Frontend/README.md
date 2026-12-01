# Frontend — ARENA XVIII

Primeira entrega do frontend ARENA XVIII, criada com React, Vite e TypeScript. Inclui rotas e telas iniciais com formulário visual de login; autenticação real e integração com o backend serão feitas posteriormente.

## Requisitos

- Node.js 24
- pnpm 12.8.1

O backend declara pnpm 10.34.9 em `Backend/package.json` e informa pnpm 12 no README. O frontend mantém seu próprio `package.json` e lockfile.

## Executar

Na pasta `Frontend/`:

```powershell
pnpm install --frozen-lockfile
pnpm dev
pnpm test
pnpm lint
pnpm build
```

## Estado atual

A aplicação oferece `/login`, `/dashboard`, `/events` e `/unauthorized`; `/` redireciona a `/login`. O formulário não envia credenciais. As telas de Painel, Eventos e Não autorizado são informativas e não implementam regras de negócio ou proteção de rotas. A navegação é local.

A marca textual ARENA XVIII usa a paleta aprovada de amarelo, preto, cinza e ciano. `src/config/api.ts` lê a variável `VITE_API_BASE_URL`, exemplificada em `.env.example`; nenhuma chamada à API é feita nesta etapa.

Vitest, Testing Library e jsdom cobrem rotas, estrutura acessível e ausência de envio por `fetch`/`XMLHttpRequest`.

## Prompts

- [`uc-autenticar.md`](prompts/uc-autenticar.md): etapas e limites da primeira entrega.
- [`uc-autenticar-testes-e-tdd.md`](prompts/uc-autenticar-testes-e-tdd.md): testes e TDD para rotas e telas iniciais.
