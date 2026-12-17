---
"@amfernandesinc/ui": patch
---

**Com `<UIProvider theme={false}>`, o `AppShell` esconde o sol/lua sozinho.** `theme={false}` diz que outro gerenciador (`next-themes`) é dono da classe `dark`. Mesmo assim, o shell desenhava o seletor da lib, que gravava numa chave que ninguém lia, e era preciso lembrar de `themeToggle={false}`. Agora o seletor some sozinho. Para mostrá-lo, passe `themeToggle` ou um `theme` ao shell.
