---
"@amfernandesinc/ui": minor
---

Adiciona `createTheme({ storageKey })` em `@amfernandesinc/ui/hooks/use-theme`: aplica o tema guardado pelo app, alterna entre claro e escuro com `toggleTheme()`, define a escolha com `setPreference('light' | 'dark' | 'system')`, lê com `usePreference()` (para um seletor Sistema, Claro e Escuro) e expõe `useIsDark()`. Cada app guarda a escolha na própria chave, e falhas do armazenamento não quebram o tema.
