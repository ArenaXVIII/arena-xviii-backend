# Por que um método, antes de começar

> **Público:** estudantes de Ciência da Computação com Git e GitHub em nível básico, que vão trabalhar um caso de uso do ARENA XVIII (Sistema de Gestão de Atlética Universitária) com ajuda de um assistente de IA (inteligência artificial).
> **Documento de apoio de:** [`uc-buscar.md`](./uc-buscar.md), o prompt que leva o caso de uso "Buscar Evento por Identificador" (UC27 proposto) da especificação à implementação verificada.
> **Você vai:** entender o problema que motiva o método e se preparar para o primeiro passo. **Nada aqui exige conhecimento além de Git e GitHub básicos.** Os termos técnicos do método aparecem depois, um de cada vez, no momento em que forem necessários.

---

## 1. O problema

Um **caso de uso** (UC, do inglês *use case*) é a descrição de um comportamento do sistema do ponto de vista de quem o usa: "cadastrar um evento", "divulgar um evento", "buscar um evento pelo identificador".

Um jeito comum de trabalhar um caso de uso é este: ler o enunciado, escrever código, testar na mão duas ou três vezes e declarar que está pronto.

Esse jeito funciona até alguém perguntar:

- **o que exatamente** foi pedido, e quem confirmou?
- **o que acontece** quando algo dá errado?
- **como eu sei** que o que você diz que funciona de fato funciona, sem precisar confiar em você?

## 2. Um caso real

O curso nasceu de um caso de verdade, em outro projeto. O UC12, "Cadastrar Produto", do projeto CeliLac, parecia concluído: o sistema respondia, os dados eram gravados, havia testes e um relatório afirmando **100%** de cobertura das regras.

Quando alguém conferiu item por item, apareceu isto:

| O relatório dizia | O que se encontrou |
|---|---|
| "Regras de negócio 100% cobertas, incluindo preço positivo" | O código **não tinha o campo preço**. |
| "Fluxos de falha contemplados" | A falha ao gravar no banco **não tinha teste**. |
| "Critérios de aceite CA01 a CA05 cumpridos" | O documento só definia **CA01 a CA04**. |

Ninguém mentiu. Eram **afirmações sem prova**, e a prova nunca tinha sido pedida. O relato completo, com as fontes, está no módulo 0 do curso.

O mesmo risco existe no ARENA XVIII. Um exemplo: o evento tem os campos `budget`, `responsibles` e `activities`. Um relatório poderia dizer "a busca retorna todos os dados do evento" sem que ninguém tivesse decidido se dados de planejamento interno devem ser públicos. Sem uma decisão registrada, não há como saber se isso é acerto ou vazamento.

## 3. Antes de ler adiante: tente você

Imagine que você precisa implementar "buscar um evento pelo identificador" (`GET /events/:eventId`). Sem abrir nenhum material, escreva em cinco minutos:

1. As **decisões** que você teria de tomar antes de escrever a primeira linha. Por exemplo:
   - que informações do evento devolver (nome, data, local? orçamento e responsáveis também?);
   - o que responder se o evento não existir;
   - um evento ainda em planejamento (`planning`) ou cancelado (`cancelled`) deve aparecer para o público, se a listagem (UC26) só mostra eventos divulgados (`published`)?
2. **Quem** deveria tomar cada uma: você, o professor, a equipe ou o assistente de IA?
3. Como você **mostraria** a alguém que a busca está correta, sem que essa pessoa precise acreditar em você?

Guarde o papel. Você vai relê-lo no fim.

## 4. A tentativa ingênua

A tentativa mais comum, com ou sem IA, é **pedir o código direto**: "implemente a busca de evento por identificador".

Ela falha por dois motivos simples:

- As decisões da pergunta 1 são **tomadas em silêncio**, por você ou pelo assistente. Quando alguém discorda (por exemplo, "por que um evento cancelado aparece na busca, se não aparece na listagem?"), não há onde apontar para mostrar que aquilo foi combinado.
- O resultado é descrito em palavras ("funciona, testei"). Palavra não pode ser conferida por outra pessoa. Só algo que se pode **repetir e observar** pode, como um teste automatizado ou um cenário `.http` com **Esperado × Obtido**, como os que o projeto já tem para o UC03 e o UC26.

## 5. A ideia central

> Um caso de uso só está pronto quando **cada item** da sua descrição termina em uma **prova** ou em uma **decisão registrada** de adiamento ou exclusão. Todo o resto é afirmação.

O método que o curso ensina é uma forma de chegar a isso **sempre do mesmo jeito**. Por enquanto, guarde só três ideias, que são o fundamento de tudo o que vem depois:

1. **Decidir antes de construir.** O que o caso de uso deve fazer fica **escrito e confirmado** antes de qualquer código.
2. **Provar, não descrever.** Cada afirmação importante deve poder ser verificada por outra pessoa.
3. **Uma pessoa responde pelo resultado.** Quem aprova é você (ou quem tem essa responsabilidade no seu grupo), não o assistente.

## 6. O que o método custa

Seria desonesto esconder o custo. O método exige mais perguntas e mais registro no começo do que "pedir o código". Ele **compensa** quando o trabalho será entregue, avaliado ou mantido por outra pessoa, porque o erro achado cedo é mais barato que o achado tarde. Para um exercício descartável, é excessivo.

## 7. Seu primeiro passo

O primeiro módulo do curso é o **módulo 0 — O que significa um caso de uso estar "pronto"?** Ele pede apenas que você prepare a **descrição** do seu caso de uso, sem programar.

No ARENA XVIII, a entidade já está escolhida: **Evento** (`Event`), e o caso de uso é "buscar um evento pelo identificador" (`eventId`).

1. Escreva, em meia página: quem usa (por exemplo, um visitante que viu o evento na listagem), o que acontece no caso normal, **duas regras** e **uma situação em que algo dá errado** (por exemplo, o evento não existe ou foi excluído).
2. Para cada uma, escreva uma frase dizendo **como você mostraria** que está certo.

Exemplo de regra bem escrita: "Um evento em `planning` não é retornado pela busca pública. **Como eu mostraria:** crio um evento com `POST /events` (ele nasce em `planning`), busco pelo `eventId` devolvido e espero `404`."

Aqui você ainda não precisa saber **como** provar tecnicamente em todos os casos: precisa apenas **dizer o que seria uma prova**. O resto vem nos módulos seguintes.

## 8. Como saber que funcionou

- [ ] Sei explicar com minhas palavras a diferença entre "o relatório diz" e "está provado".
- [ ] Reli o papel da seção 3 e marquei o que mudaria hoje.
- [ ] Sei qual é a entidade (`Event`) e qual é o caso de uso (buscar por `eventId`).
- [ ] Tenho duas regras e uma situação de erro escritas, cada uma com a frase "como eu mostraria".

## 9. Armadilhas comuns

- **Ampliar o escopo** ("buscar evento e já permitir editar", "buscar por nome também"). Busca por nome já pertence à listagem (UC26); edição é outro caso de uso. Fique em uma operação.
- **Regra vaga** ("validar o identificador"). Uma regra boa diz qual entrada seria recusada e qual resposta você esperaria: "`GET /events/abc` retorna `400`, porque `abc` não é UUID".
- **Esquecer a coerência com o que já existe.** A busca não pode contradizer a listagem do UC26 sem uma decisão registrada (por exemplo, sobre quais estados do evento são visíveis).
- **Pular a seção 3** por parecer óbvia. Se for óbvia, escreva mesmo assim: você vai querer comparar depois.

## 10. Como lidar com a IA neste ponto

Você pode pedir ao assistente que **ajude a redigir** as regras do seu caso de uso. Mas:

1. **A decisão é sua.** Ele sugere; você escolhe e confirma. No prompt [`uc-buscar.md`](./uc-buscar.md), as sugestões do assistente aparecem como **propostas** na tabela de pendências (P1 a P10) da seção 3.2, e nada vira requisito sem a sua confirmação.
2. **Faça a pergunta decisiva você mesmo:** "que entrada inválida violaria esta regra, e que resposta eu esperaria?". Se a resposta vier genérica, a regra ainda não está pronta.
3. **Não aceite "está tudo coberto"** sem que a afirmação venha com algo que você consiga conferir: um teste, um cenário `.http` ou uma linha da matriz de evidências.

---

## Siglas usadas neste documento

| Sigla | Significado | Em uma frase |
|---|---|---|
| UC | *Use Case*, caso de uso | Comportamento do sistema do ponto de vista de quem o usa |
| IA | Inteligência Artificial | Aqui, o assistente de código usado no curso |
| CA | Critério de Aceite | Condição que o caso de uso precisa cumprir para ser aceito (CA01, CA02...) |
| UUID | *Universally Unique Identifier* | Formato do `eventId` (ex.: `3f2b...-...`) |

---

Próximo passo: o módulo 0 do curso (`m00-o-caso-pronto.md`, no material do curso; não há pasta `method/` neste repositório). Prompt de execução: [`uc-buscar.md`](./uc-buscar.md).
