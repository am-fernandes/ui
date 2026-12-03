---
"@amfernandesinc/ui": minor
---

Adiciona `createTheme({ storageKey })` em `@amfernandesinc/ui/hooks/use-theme`: aplica o tema claro ou escuro guardado pelo app, alterna entre os dois com `toggleTheme()` e expõe `useIsDark()`. Cada app guarda a escolha na própria chave, e falhas do armazenamento não quebram o tema.
