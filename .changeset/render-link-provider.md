---
"@amfernandesinc/ui": minor
---

**O link do roteador entra uma vez, no `UIProvider`.** `<UIProvider renderLink={({ href, ...props }) => <Link to={href} {...props} />}>` vale para todo link da lib: `Button`, `Badge` e `Token` com `href`, `Breadcrumb`, `Pagination` e os itens do `AppShell`. Quem monta as peças do provider soltas usa o novo `<LinkProvider renderLink={…}>`.

**Quebra:** `renderLink` sai de `Button`, `Badge`, `Token`, `Breadcrumb`, `Pagination` e `AppShell`. Passe-o uma vez ao `UIProvider` (dentro do roteador) e tire-o dos componentes. Antes, um link esquecido sem `renderLink` recarregava a página inteira.
