---
"@amfernandesinc/ui": patch
---

**`submitForm()` e `reportFormValidity()` concluem a edição em curso.** Antes, com o foco em "15/03/90" num `DateInput`, um atalho ⌘S com `submitForm()` parava em "Data inválida. Use o formato dd/mm/aaaa.": o ano só era completado ao sair do campo, com Enter ou com Tab. No `MultiInput`, o texto digitado ficava fora da lista: o formulário saía sem ele, e um campo `required` passava vazio. Agora o campo conclui a edição antes da validação, como ao sair dele: o formulário envia `1990-03-15`, e o texto vira item (um número inválido fica no campo e barra o envio).
