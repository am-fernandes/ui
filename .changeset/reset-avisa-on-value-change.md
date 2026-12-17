---
"@amfernandesinc/ui": patch
---

**`DateInput` e `MultiInput` não controlados avisam `onValueChange` no reset do formulário, como os outros campos.** Antes, o campo voltava ao `defaultValue` na tela, mas o app não ouvia nada: um resumo, um salvamento automático ou um botão que dependia do valor ficavam com o valor editado. Agora o reset chama `onValueChange` com o padrão, uma vez, quando o valor muda. No modo controlado, nada muda.
