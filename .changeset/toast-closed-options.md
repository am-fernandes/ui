---
"@amfernandesinc/ui": minor
---

**`toast()` aceita só texto e uma lista fechada de opções.** `ToastOptions` deixa de ser o `ExternalToast` do Sonner menos cinco chaves e vira: `id`, `description` (texto), `duration`, `dismissible`, `action` e `cancel` (`{ label, onClick }`), `onDismiss` e `onAutoClose`. A mensagem de `toast()` e os resultados de `toast.promise` também são texto.

**Quebra:** `position`, `icon`, `invert`, `richColors`, `actionButtonStyle`, `cancelButtonStyle`, `toasterId` e JSX em mensagem, descrição ou ação saem do tipo e são descartados em runtime. Um `position` por toast abria uma segunda região de notificações, e um `toasterId` fazia o toast sumir sem aviso. Fora de produção, o que não era texto avisa no console. Novos tipos: `ToastAction` e `ToastPromiseResult`.
