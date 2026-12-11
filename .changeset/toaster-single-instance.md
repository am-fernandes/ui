---
"@amfernandesinc/ui": patch
---

**Dois `<Toaster />` não mostram mais cada toast duas vezes.** Um app que monta `<UIProvider>` e esquece o `<Toaster />` antigo tinha toda notificação em dobro. Agora só o primeiro toaster montado desenha, o segundo avisa no console (fora de produção) e assume quando o primeiro sai.
