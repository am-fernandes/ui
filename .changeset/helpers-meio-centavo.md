---
"@amfernandesinc/ui": patch
---

**`toCents`, `percentOfTotal` e `percentFromValue` arredondam o meio centavo para longe do zero.** `toCents(1.005)` dava 100, porque o float de 1,005 fica um pouco abaixo, e `toCents(-0.005)` dava 0, porque o `Math.round` leva -0,5 para cima. Agora eles dão 101 e -1, e o `formatBRL`, que passa pelo `toCents`, mostra "R$ 1,01". `percentOfTotal(2.3, 15)`, que vale 34,5 centavos, dava 0,34 por causa do float do produto e agora dá 0,35. `percentFromValue(0.43, 40)`, que é 1,075%, dava 1,07 e agora dá 1,08.
