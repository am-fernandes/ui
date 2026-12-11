---
"@amfernandesinc/ui": patch
---

**`FilterBar`: o `DateRangePicker` ganha a largura dele (256px) e o período inteiro cabe.** A regra antiga mirava o filho direto `[data-slot=date-range-picker]`, mas o filho é o campo que o envolve: nunca casava, e o período ficava em 224px, cortando "dd/mm/aaaa — dd/mm/aaaa".
