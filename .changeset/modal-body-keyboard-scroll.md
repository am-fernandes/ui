---
"@amfernandesinc/ui": patch
---

**O corpo rolável do `Dialog`, do `Sheet` e do `AlertDialog` recebe o foco do teclado quando não tem nada focável.** Antes, um texto longo (termos, histórico) só rolava com o mouse: o Tab ia direto para os botões do rodapé. Agora, quando o corpo rola e não tem campo, botão nem link, ele entra no Tab logo antes do rodapé, e as setas e o Page Down rolam o texto. O foco continua abrindo no mesmo lugar, e um formulário não ganha parada nova: os campos já levam o Tab até lá.
