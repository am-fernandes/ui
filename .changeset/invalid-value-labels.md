---
"@amfernandesinc/ui": minor
---

**Novas chaves de texto.** `FileUpload` ganha `labels.acceptCategories`, os nomes que a dica do `accept` usa ("Imagens", "Vídeos", "Áudios", "Textos"); o objeto é mesclado aos padrões, e o tipo exige as quatro chaves: `image`, `video`, `audio` e `text`. `TimePicker` ganha `labels.invalidTime` ("Horário inválido. Use o formato HH:MM.") e `MultiInput` ganha `labels.invalidNumber` ("Número inválido. Use apenas números inteiros positivos."). `Video` ganha `labels.empty` ("Sem vídeo"), mostrado quando o `src` vem vazio, como o "Sem imagem" do `Image`; antes aparecia "Fonte de vídeo inválida". Os três se trocam no próprio componente ou em `<UIProvider labels>` (`timePicker.invalidTime`, `multiInput.invalidNumber`, `video.empty`), como os demais textos da lib.
