---
"@amfernandesinc/ui": minor
---

Novo `TitleTooltips`: montado uma vez na raiz, ao lado do `<Toaster />`, mostra o `title` de qualquer elemento no tooltip da lib, no lugar do tooltip do navegador. Vale para o `title` escrito pelo app e para o que outra lib põe no HTML.

- Tem o visual, o atraso (200ms) e a posição do `Tooltip`, nos temas claro e escuro, e abre dentro do `Dialog`/`Sheet` aberto.
- Sob o ponteiro, o `title` fica vazio, para o navegador não mostrar o dele, e o texto passa para `aria-label` (quando era o único nome, como num botão só de ícone) ou `aria-description`. Tudo volta quando o ponteiro sai.
- Abre também no foco pelo teclado, sem esperar, o que o do navegador nunca faz. Fecha com Esc, no clique, na rolagem e ao sair da janela.
- Campos (`input`, `select`, `textarea`), `iframe`, `object`, `embed` e `option` ficam com o nativo, porque o navegador usa o `title` deles para outra coisa. `data-native-title` num elemento ou ancestral também mantém o nativo. No toque não aparece, como o do navegador.
