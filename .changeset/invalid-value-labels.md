---
"@amfernandesinc/ui": minor
---

**Novas chaves de texto.** `FileUpload` ganha `labels.acceptCategories`, os nomes que a dica do `accept` usa ("Imagens", "Vídeos", "Áudios", "Textos"); o objeto é mesclado aos padrões, e o tipo exige as quatro chaves: `image`, `video`, `audio` e `text`. `TimePicker` ganha `labels.invalidTime` ("Horário inválido. Use o formato HH:MM.") e `MultiInput` ganha `labels.invalidNumber` ("Número inválido. Use apenas números inteiros positivos."). Os dois se trocam em `<UIProvider labels={{ timePicker: { invalidTime: "…" } }}>` e `<UIProvider labels={{ multiInput: { invalidNumber: "…" } }}>`, como os demais textos da lib.
