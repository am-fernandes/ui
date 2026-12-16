---
"@amfernandesinc/ui": patch
---

**`NumberInput` e `PercentageInput` com uma casa decimal leem o ponto de milhar.** Com `decimals={1}` (ou um `step` de uma casa, como `0.5`), digitar "1.250" guardava 1,2 sem aviso: o campo cortava o segundo dígito depois do ponto e o terceiro nunca chegava. Agora "1.250" é 1250, como já era com duas casas. Enquanto se digita, "1.25" aparece como "1,25", com as duas casas; se o campo for deixado assim, o valor é arredondado (1,3), como qualquer valor com mais casas. Uma vírgula digitada continua parando na primeira casa.
