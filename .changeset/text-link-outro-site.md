---
"@amfernandesinc/ui": patch
---

**`TextLink` reconhece endereço de outro site escrito com espaço, `\` ou sem as barras.** O `TextLink` decidia pelo texto cru se o link era de outro site. `" https://…"` com espaço na frente, `/\site.com`, `\\site.com` e `http:site.com` levam a outro site no navegador, mas passavam pelo `renderLink` do app como página interna, sem nova aba, sem ↗ e sem o aviso ao leitor de tela. Agora o `TextLink` lê o endereço como o navegador lê: o que sai do app abre em nova aba, e caminhos, `#…` e `?…` seguem pelo roteador.
