---
"@amfernandesinc/ui": patch
---

**`TimePicker`: clicar no ":" ou na borda da caixa não chama `onBlur` no meio da edição.** O clique fora dos dígitos já levava o foco para a parte mais próxima, mas antes o navegador tirava o foco da caixa no `mousedown`: o `onBlur` do app rodava, e um react-hook-form com `mode: "onBlur"` validava um horário ainda sendo digitado. Agora o foco fica na caixa até o clique escolher a parte.
