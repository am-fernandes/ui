---
"@amfernandesinc/ui": patch
---

**`IconButton` desabilitado como gatilho de `DropdownMenu` aparece esmaecido**, como nos outros lugares. Antes, o menu apagava a marca `data-disabled` do botão: ele não respondia ao clique, mas parecia habilitado. O `Button` gatilho de um overlay também mantém `data-disabled` e `data-loading`.
