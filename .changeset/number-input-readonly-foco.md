---
"@amfernandesinc/ui": patch
---

**`NumberInput` somente leitura não muda com o foco.** Ao clicar no campo, o texto perdia o ponto de milhar ("1.250,5" virava "1250,5"), como num campo em edição. E, ao sair dele, um valor com mais casas que `decimals` era arredondado e chegava em `onValueChange`, num campo que não se edita. Agora o campo somente leitura mantém o texto formatado e não chama `onValueChange`, como o `PercentageInput` e o `CurrencyInput`.
