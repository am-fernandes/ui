---
"@amfernandesinc/ui": minor
---

**`Schedule` mostra num `Tooltip` o título do evento que não cabe.** Numa célula estreita do mês, da semana ou da lista, o título termina em reticências e o fim dele sumia sem jeito de ler ("Vencimento da garantia (av…"). Agora, ao passar o mouse ou focar o evento pelo teclado, o título inteiro aparece no `Tooltip` da lib, como no `Token` e no `Typography truncate`. Um título que cabe não abre nada, e os eventos com `renderEventDetails` continuam abrindo o popover no clique. O app não precisa mudar nada.
