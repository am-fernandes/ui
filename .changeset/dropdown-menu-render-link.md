---
"@amfernandesinc/ui": patch
---

**Os itens com `href` do `DropdownMenu` (e as etapas escondidas do `Breadcrumb`, que abrem nele) passam pelo `renderLink` do app.** Antes eram um `<a>` comum: a navegação recarregava a página em vez de usar o roteador.
