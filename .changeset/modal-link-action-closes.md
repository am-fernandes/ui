---
"@amfernandesinc/ui": patch
---

**Ação com `href` fecha o `Dialog` e o `Sheet`.** Um `primaryAction` ou `secondaryAction` que é link (`{ label: "Ver lead", href: "/leads/42" }`) agora fecha o modal ao ser clicado, como as outras ações. Antes, numa rota do lado do cliente, a página mudava por trás e o modal ficava aberto por cima.
