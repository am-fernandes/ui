---
"@amfernandesinc/ui": minor
---

Adiciona `createTheme({ storageKey })` em `@amfernandesinc/ui/hooks/use-theme`: aplica o tema guardado pelo app, alterna entre claro e escuro com `toggleTheme()`, define a escolha com `setPreference('light' | 'dark' | 'system')`, lê com `usePreference()` (para um seletor Sistema, Claro e Escuro) e expõe `useIsDark()`. Cada app guarda a escolha na própria chave, e falhas do armazenamento não quebram o tema. A escolha acompanha outras abas, funciona na renderização no servidor, e `themeInitScript(storageKey)` (também em `@amfernandesinc/ui/lib/theme-init-script`) gera o script que aplica o tema antes da primeira pintura.
