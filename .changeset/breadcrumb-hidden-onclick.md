---
"@amfernandesinc/ui": patch
---

**Breadcrumb: o passo escondido no menu "…" mantém o `onClick`.** Com `maxItems`, os passos do meio vão para um menu; o `onClick` deles (analytics, `event.preventDefault()` para o roteador) era perdido ali e agora roda com o mesmo evento do link.
