---
"@amfernandesinc/ui": minor
---

**`Input` só aceita tipos de texto.** `type` passa a ser `InputType`: `text`, `email`, `password`, `search`, `tel` ou `url`. Os outros tipos desenham o seletor do próprio navegador (data, cor, faixa, arquivo, setas de número), que a lib substitui por `DateInput`, `TimePicker`, `Slider`, `FileUpload` e `NumberInput`.

**Quebra:** `type="date"`, `"number"`, `"color"`, `"range"`, `"file"` etc. não compilam mais, e em runtime viram `text` com aviso no console fora de produção. `list`, que abre as sugestões nativas do navegador, também sai: use `Combobox`.
