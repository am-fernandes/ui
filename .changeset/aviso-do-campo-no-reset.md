---
"@amfernandesinc/ui": patch
---

**`TimePicker`: o aviso do próprio campo sai no reset do formulário e quando o valor muda por fora.** Antes, "Horário inválido" e o `aria-invalid` ficavam na tela depois de um `<button type="reset">`, de um `reset()` ou de um `setValue` do react-hook-form, embaixo de um horário certo. Colar um horário válido e as setas que completam o horário também não tiravam o aviso. Num campo controlado, o reset nativo mostra o `value` de novo, como um input nativo: os dígitos que não viraram valor saem.
