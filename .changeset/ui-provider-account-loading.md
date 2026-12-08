---
"@amfernandesinc/ui": minor
---

Setup da lib num único provider, e loading da conta separado no shell.

- Novo `UIProvider`: instala o tema (`installTheme`), monta `<Toaster />` e `<TitleTooltips />`, e compartilha o store de tema com o `AppShell` via contexto. Dá para desligar cada peça (`theme={false}`, `toaster={false}`, `titleTooltips={false}`).
- `AppShell` ganha `accountLoading`: a faixa da conta vira skeleton sem misturar com o `loading` do restante do shell. Prefira `accountLoading` quando só a conta ainda não chegou.
- `submitForm` e `reportFormValidity` em `@amfernandesinc/ui/lib/form` disparam validação nativa com as mensagens da lib no lugar do balão do navegador.
