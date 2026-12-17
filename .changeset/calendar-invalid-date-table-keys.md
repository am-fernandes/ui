---
"@amfernandesinc/ui": patch
---

**Datas e tabela mais robustas.** `disabledDays` com uma data inválida (`new Date("")`, de um campo vazio) não quebra mais o `Calendar`, o `DatePicker` e o `DateRangePicker`: nenhum dia fica bloqueado. No `Table`, duas colunas com o mesmo `header` (dois `""`, por exemplo) não trocam mais as células nem avisam de chave repetida.
