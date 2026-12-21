---
"@amfernandesinc/ui": patch
---

**No celular, o `ButtonGroup` não estica mais o `IconButton`.** Abaixo de 640px, um grupo `auto` com duas ou mais ações de texto empilha, e todos os filhos ficavam com a largura toda, inclusive um `IconButton`: o "⋯" que abre um `DropdownMenu` virava uma barra vazia com o ícone no meio. Agora as ações de texto continuam na largura toda, uma por linha, e o `IconButton`, também como gatilho de um menu, `Popover` ou `Tooltip`, mantém o quadrado numa linha com os outros ícones, do lado do `align`. O app que embrulhou as ações em `orientation="horizontal"` só para evitar isso pode voltar ao padrão.
