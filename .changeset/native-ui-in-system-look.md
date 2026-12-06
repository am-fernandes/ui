---
"@amfernandesinc/ui": patch
---

O que o navegador desenha sozinho segue o sistema, sem nada no app:

- `checkbox`, `radio`, `range` e `progress` nativos (fora dos componentes) usam a cor primária (`accent-color`), também numa parte escura da página.
- Um campo preenchido pelo autofill mantém a superfície e o texto do campo, nos dois temas, sem o azul claro e o texto preto do Chrome (nem o filtro do Firefox).
- Um toque no celular não pisca o realce cinza: os controles já mostram o próprio estado de pressionado e o anel de foco.
