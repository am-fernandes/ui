---
"@amfernandesinc/ui": patch
---

**Textos mesclados com o padrão.** Um texto passado como `undefined` (`labels={{ close: undefined }}`) não apaga mais o padrão da lib: ele volta a aparecer, em vez de ficar vazio. Objetos de texto aninhados, como `previous`, `next` e `views` do `Schedule`, e `acceptCategories` e `sizeUnits` do `FileUpload`, passam a ser mesclados chave a chave: um override parcial mantém o resto do padrão. Vale para os componentes que recebem `labels` e para `<UIProvider labels>`.
