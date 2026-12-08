---
"@amfernandesinc/ui": minor
---

Os campos mostram a validação do navegador como o próprio erro, sem o balão.

Num formulário sem `noValidate`, quando um envio do usuário (botão ou Enter) é barrado por `required`, `pattern`, `min`/`max`, `type="email"` ou `setCustomValidity`:

- O campo cancela o balão do navegador e mostra a mensagem dele no `error`, com borda vermelha, `aria-invalid` e leitura pelo leitor de tela.
- O primeiro campo barrado recebe o foco: o controle que a pessoa usa, nunca um input escondido.
- A mensagem some quando o valor fica válido e é atualizada quando o campo é deixado ainda inválido. O `error` do app tem prioridade, e o reset do formulário limpa.
- Um `checkValidity()` do app continua sem mostrar nada.

Vale para `Input`, `Textarea`, `NumberInput`, `CurrencyInput`, `PercentageInput`, `CPFInput`, `CNPJInput`, `CEPInput`, `PhoneInput`, `DateInput`, `DateRangePicker`, `TimePicker`, `InputOTP`, `MultiInput`, `Select`, `Combobox`, `Checkbox`, `Switch`, `RadioGroup` e `SegmentedControl`. `FileUpload` usa o próprio erro de obrigatório, mas segue o mesmo contrato de foco.

`Combobox` e `TimePicker` com `required` passam a barrar o envio nativo enquanto estão vazios, como os outros campos. Antes, só anunciavam o obrigatório, e o formulário saía sem o valor.
