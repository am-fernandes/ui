---
"@amfernandesinc/ui": patch
---

**Contador `secondary` numa aba inativa aparece como selo.** O `Badge variant="secondary"` tem a mesma cor do trilho das `Tabs`, e no `badge` de uma aba inativa sumia: ficava só o número solto. Agora, numa aba inativa, ele ganha o fundo da aba ativa e continua com cara de selo, nos dois temas. Na aba ativa e fora das `Tabs`, nada muda. O `Badge` também passa a dizer a variante em `data-variant`.
