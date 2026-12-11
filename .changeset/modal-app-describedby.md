---
"@amfernandesinc/ui": patch
---

**`Dialog`, `Sheet` e `AlertDialog` sem `description` mantêm o `aria-describedby` que o app passou em `contentProps`.** Antes, sem descrição, o atributo era apagado, inclusive o do app; com descrição, os dois continuam juntos.
