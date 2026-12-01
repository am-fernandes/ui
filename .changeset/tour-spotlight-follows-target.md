---
"@amfernandesinc/ui": patch
---

`Tour`: o spotlight acompanha o alvo a cada quadro. Antes, o recorte era calculado uma vez, no início do passo. Um alvo que ainda estava em animação, como o painel de uma `Sheet` que está abrindo, ficava com o recorte no lugar errado.
