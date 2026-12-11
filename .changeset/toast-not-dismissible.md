---
"@amfernandesinc/ui": patch
---

**`toast` com `dismissible: false` fica até o código fechá-lo.** O X continuava lá sem fazer nada, e o toast sumia sozinho em 4 segundos. Agora não há X nem tempo (a não ser com `duration`), e só `toast.dismiss(id)` o fecha; um `cancel` junto é descartado com aviso, porque não o fecharia. A documentação de `onDismiss` deixa de dizer que ele roda no `cancel`.
