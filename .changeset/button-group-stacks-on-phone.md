---
"@amfernandesinc/ui": minor
---

**`ButtonGroup` empilha no celular.** O novo padrão de `orientation` é `"auto"`: uma linha que, abaixo de 640px, vira coluna quando tem duas ou mais ações de texto (`Button`, ou um grupo aninhado). Cada ação ocupa a largura toda, na ordem de leitura. Antes, lado a lado, elas quebravam desalinhadas e cortavam o texto. Uma linha de `IconButton`s e um grupo na barra do `AppShell` continuam em linha.

Para uma toolbar que fica em linha em qualquer tela, passe `orientation="horizontal"`. A regra está no `tokens.css`; quem importa o CSS da lib não precisa fazer mais nada.
