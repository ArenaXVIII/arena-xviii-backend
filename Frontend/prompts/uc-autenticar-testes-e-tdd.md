# Guia — testes e TDD da primeira entrega do frontend

> Guia complementar a `uc-autenticar.md`. O escopo é validar rotas e telas iniciais, não autenticar ou integrar com o backend.

## Base do projeto

O frontend usa React, Vite, TypeScript, Vitest, Testing Library, jest-dom e jsdom. O domínio pertence à Atlética XVIII de Março. O backend não oferece endpoint de login confirmado.

## Comportamentos da primeira entrega

Os testes devem cobrir apenas os comportamentos aprovados:

- `/` redireciona para `/login`;
- `/login` mostra E-mail, Senha e o botão Entrar;
- submeter o formulário não chama `fetch`, não envia credenciais e não autentica; a interface informa que login será integrado depois;
- `/dashboard`, `/events` e `/unauthorized` renderizam seus placeholders informativos;
- a navegação leva às telas previstas sem representar controle de acesso.

Use consultas acessíveis por papel e rótulo. Não teste classes CSS como substituto de comportamento. Não use credenciais reais nem dados de eventos inventados.

## Ciclo TDD

1. **RED:** escreva somente o teste de um comportamento aprovado e execute-o. Confirme que o teste rodou e falhou pelo comportamento ausente.
2. **GREEN:** implemente o mínimo para passar, sem antecipar integração ou regra de negócio.
3. **REFACTOR:** melhore a estrutura mantendo os testes verdes.

Erro de importação, compilação ou configuração não é RED válido: corrija a preparação e execute o teste novamente. Se um teste passa desde a primeira execução, classifique-o como caracterização.

## Limites

Testes em jsdom não comprovam aparência real, responsividade entre navegadores ou acessibilidade com tecnologia assistiva. Um teste que observa `fetch` não exclui outros mecanismos de rede; declare exatamente o que foi observado.

O formulário pode impedir o envio e mostrar uma mensagem de indisponibilidade, mas não pode afirmar que autenticou. As rotas de Painel, Eventos e Não autorizado são acessíveis diretamente; não há guarda de autenticação.

## Evidências

Registre o comando, código de saída, contagem, resultado e interpretação. Diferencie RED válido, falha de preparação, GREEN e comportamento não verificado. Não invente saídas, evidências ou aprovação.
