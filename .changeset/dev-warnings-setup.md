---
"@amfernandesinc/ui": patch
---

Dois avisos novos no console, fora de produção, para erros de setup que antes falhavam em silêncio:

- `toast()` sem `<Toaster />` montado: o toast não aparecia e nada dizia por quê. Agora a lib avisa uma vez, um instante depois. Assim, um toast disparado no carregamento, antes do `Toaster` da raiz montar, não gera aviso.
- `AppShell` fora do `<UIProvider>` com um tema que ninguém instalou: o sol/lua não fazia nada. Agora a lib avisa para montar o `UIProvider` ou chamar `installTheme()` no `theme` passado.
