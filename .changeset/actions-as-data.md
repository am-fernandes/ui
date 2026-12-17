---
"@amfernandesinc/ui": minor
---

**Ações como dados: `primaryAction` e `secondaryAction` em `Dialog`, `Sheet`, `Card` e `EmptyState`.** Antes, cada tela montava o rodapé com `Button`s e escolhia sozinha a ordem, a variante e o tamanho. Também cuidava do spinner e do fechar. Agora o app descreve a ação (`{ label, onClick }`, ou `href`, `form`, `icon`, `disabled`, `loading`) e a lib desenha o resto:

- A secundária vem contornada, antes da principal. A principal é cheia, ou vermelha com `tone: "destructive"`. As duas ficam num `ButtonGroup`, que empilha no celular.
- Se `onClick` devolve uma Promise, o botão mostra o spinner e ignora cliques até ela terminar.
- No `Dialog` e no `Sheet`, a principal fecha o modal quando termina e o deixa aberto se lançar erro ou rejeitar. Com `form: "id"`, ela envia o formulário do corpo. A secundária sem `onClick` é o "Cancelar" e só fecha; com `onClick` ("Limpar"), roda e o modal continua aberto.
- No `EmptyState` compacto, os botões saem em `sm` e empilhados.

`footer` (e `actions` no `EmptyState`) continua para o caso raro que não é um par de botões. Se vierem junto com as ações, as ações vencem e o console avisa. Tipos novos: `ActionSpec` e `PrimaryActionSpec`.
