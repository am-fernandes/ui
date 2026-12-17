---
"@amfernandesinc/ui": minor
---

Novo `ButtonGroup`: agrupa `Button` / `IconButton` com gap fixo e alinhamento fechado (`align`: `start` | `center` | `end` | `between`; `orientation`: `horizontal` | `vertical`).

O grupo ocupa a largura (ou altura) do container por padrão, então `align="start"` substitui wrappers `justify-self-start`, `align="end"` substitui `ml-auto` / `justify-end`, e `align="between"` espalha ações na linha — sem `className` no botão.

`width="fit"` faz o grupo abraçar as ações. Use num grupo aninhado dentro de `between`, onde o grupo de fora já posiciona o conjunto à direita.
