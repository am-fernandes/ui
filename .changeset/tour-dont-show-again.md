---
"@amfernandesinc/ui": minor
---

`Tour` ganha `withDontShowAgain`, que adiciona um checkbox "Não mostrar novamente" ao balão, na última etapa. `onClose` passa a receber um segundo argumento, `dontShowAgain`, com o estado do checkbox ao fim do tour (`false` quando a prop não é usada). O rótulo vem de `labels.dontShowAgain`. Quem salva a escolha é o app, no `onClose`.
