---
"@amfernandesinc/ui": patch
---

**`Badge` com `icon` funciona num Server Component.** O `Badge` voltou a ser módulo de servidor: `<Badge icon={CheckCircle2}>` direto numa página do App Router não quebra mais com "Functions cannot be passed directly to Client Components". Com `href`, o link continua vindo do `renderLink` do `UIProvider`.
