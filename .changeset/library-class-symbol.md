---
"@amfernandesinc/ui": patch
---

Por dentro, a lib estiliza as próprias composições (o dia do calendário, a confirmação pendente do `AlertDialog`, os botões do `FileUpload`) de um jeito só: por um Symbol que o app não consegue escrever. O `internalClassName` sai, e o `omitStyleProps` passa a descartar também chaves Symbol. Uma classe da lib não vaza de um componente para outro, e nenhum nome de prop serve de escape hatch. Nada muda para o app.
