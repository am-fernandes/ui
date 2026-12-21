---
"@amfernandesinc/ui": patch
---

**`formatBRL` junta o "R$" e o número com um espaço que não quebra.** Numa coluna estreita (valor de contrato, média por órgão), o "R$" ficava sozinho numa linha e o número ia para a de baixo. Agora o espaço é o U+00A0, o mesmo do `Intl.NumberFormat` com `style: "currency"`, e o valor desce inteiro. A mensagem de limite do `CurrencyInput` ("O valor máximo é R$ 50,00.") usa o mesmo espaço. `parseBRNumber`, `toBRLMoney` e o colar do `CurrencyInput` leem o texto novo. Um teste do app que compara o texto exato com `toBe("R$ 1,00")` passa a precisar do `"R$\u00a01,00"`; `getByText` e `toHaveTextContent` já tratam os dois espaços como iguais.
