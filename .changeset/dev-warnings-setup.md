---
"@amfernandesinc/ui": patch
---

Um aviso novo no console, fora de produção, para um erro de setup que antes falhava em silêncio: `toast()` sem `<Toaster />` montado. O toast não aparecia e nada dizia por quê. Agora a lib avisa uma vez, um instante depois. Assim, um toast disparado no carregamento, antes do `Toaster` da raiz montar, não gera aviso.
