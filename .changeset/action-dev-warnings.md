---
"@amfernandesinc/ui": patch
---

**O console avisa, fora de produção, sobre uma ação como dado que não faz nada.** Dois casos passavam em silêncio. O primeiro é uma ação sem `onClick`, `href` nem `form` num `Card` ou num `EmptyState`: o "Cancelar" que fecha um modal, mas ali não há modal para fechar, e o clique não faz nada. O segundo é `form` junto com `onClick`: o botão envia o formulário e o `onClick` nunca roda. O comportamento não muda.
