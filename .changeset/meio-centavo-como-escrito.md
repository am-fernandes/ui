---
"@amfernandesinc/ui": patch
---

**`CurrencyInput`, `PercentageInput` e `NumberInput` arredondam a metade do valor escrito, não a do float.** O 1.005 do JavaScript fica guardado como 1,00499999…, então "1,005" colado num campo de duas casas dava 1,00, e `value={10.075}` aparecia como 10,07. Acontecia em 572 dos 10 mil valores com meio centavo entre 0 e 100, como 0,145 e 1,255. Agora o meio sempre arredonda para longe do zero, como o `Intl.NumberFormat` mostra: 1,01, 10,08 e 0,15. Vale para o valor colado e para o `value` que o app passa.
