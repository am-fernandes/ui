---
"@amfernandesinc/ui": patch
---

**`NumberInput` e `PercentageInput` arredondam um negativo como um positivo, e nunca mostram "-0".** Num campo sem casas decimais e com `min` negativo, "-2,5" dava -2, enquanto "2,5" dava 3. Agora o meio arredonda para longe do zero nos dois sentidos (-3 e 3), como o `Intl.NumberFormat` e a função ARRED da planilha; vale ao digitar e ao colar. A colagem do `CurrencyInput` com `allowNegative` segue a mesma regra: "-0,125" colado dá -0,13 (antes, -0,12). No `NumberInput`, "-0" ou "-0,4" num campo inteiro chamavam `onValueChange(-0)` e mostravam "-0" ao sair do campo. Agora o valor é 0 e o campo mostra "0".
