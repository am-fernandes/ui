---
"@amfernandesinc/ui": patch
---

**`Video` aceita `src` nulo ou ausente.** Como no `Image`, um registro sem vídeo (`src={imovel.video}` com `null`, ou sem o campo) mostra "Sem vídeo". Antes o tipo pedia uma string, e um `null` mostrava "Fonte de vídeo inválida".
