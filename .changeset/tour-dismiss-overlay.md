---
"@amfernandesinc/ui": patch
---

`Tour`: clicar em um botão do balão não fecha mais a `Sheet` nem o `Dialog` aberto sob ele, mesmo quando o `Tour` está fora deles. `Sheet` e `Dialog` passam a ignorar cliques e foco no balão, como já fazem com os toasts.
