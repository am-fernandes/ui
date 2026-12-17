---
"@amfernandesinc/ui": patch
---

**`TimePicker`, `DateInput` e `MultiInput`: o aviso do próprio campo sai no reset do formulário e quando o valor muda por fora.** Antes, "Horário inválido", "Data inválida" ou "Número inválido" e o `aria-invalid` ficavam na tela depois de um `<button type="reset">`, de um `reset()` ou de um `setValue` do react-hook-form, embaixo de um valor certo. No `TimePicker`, colar um horário válido, as setas que completam o horário e esvaziar a hora e os minutos também não tiravam o aviso: um horário vazio não é inválido. Num campo controlado, o reset nativo mostra o `value` de novo, como um input nativo: o que foi digitado e não virou valor sai. No `MultiInput` controlado, a lista continua sendo do app.
