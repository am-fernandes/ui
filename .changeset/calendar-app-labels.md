---
"@amfernandesinc/ui": patch
---

**`<UIProvider labels={{ calendar }}>` chega ao calendário.** Os textos do react-day-picker (`labelNext`, `labelPrevious`, `labelDayButton`…) dados no provider eram ignorados por um `Calendar` sem `labels` próprios, que é o caso dos calendários do `DateInput` e do `DateRangePicker`. Só `chooseYear`, `chooseMonth` e `backToYears` passavam.
