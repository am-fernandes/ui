---
"@amfernandesinc/ui": patch
---

`createTheme` ganha `uninstallTheme()` e o `UIProvider` o chama ao desmontar/trocar de store. Vários providers podem compartilhar a mesma instância sem duplicar listeners.
