---
"@amfernandesinc/ui": patch
---

**`submitForm()` e `reportFormValidity()` concluem a edição em curso.** Antes, com o foco em "15/03/90" num `DateInput`, um atalho ⌘S com `submitForm()` parava em "Data inválida. Use o formato dd/mm/aaaa.": o ano só era completado ao sair do campo, com Enter ou com Tab. Agora o campo conclui a edição antes da validação, como ao sair dele, e o formulário envia `1990-03-15`.
