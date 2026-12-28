---
"@amfernandesinc/ui": minor
---

**Ações no rodapé da tela num formulário longo: `sticky` no `ButtonGroup` e `stickyActions` no `FormLayout`.** A partir de 640px, os botões viram uma barra que fica no rodapé da tela enquanto os campos rolam e para no lugar dela, sob o último campo, sem cobrir o que vem depois. A barra tem a cor da superfície onde está (a página ou um `Card`) e uma borda em cima. O `ButtonGroup` `sticky` gruda enquanto o pai dele está na tela: ele é o último filho do conteúdo que fecha. No celular, os botões ficam no fim do formulário, porque empilhados cobririam um quarto da tela. No `AppShell`, o campo que recebe o foco rola para cima da barra, não para baixo dela.
