---
"@amfernandesinc/ui": patch
---

`toast.promise` também descarta opções de estilo: `className`, `style`, `classNames` e `unstyled` saem do topo e dos resultados `success`, `loading` e `error`, como já acontecia em `toast()` e `toast.error()`.
