---
"@amfernandesinc/ui": patch
---

**`Stepper` com etapas clicáveis: o rótulo cortado não é mais uma parada de Tab dentro do botão da etapa.** Um botão não pode conter outro elemento focável (o axe acusa `nested-interactive`). O botão continua sendo a parada, e o foco do teclado nele mostra o texto inteiro no tooltip.
