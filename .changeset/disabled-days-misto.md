---
"@amfernandesinc/ui": patch
---

**`disabledDays` aceita no tipo uma lista que mistura datas e presets** (`["past", feriado]`), como o `Calendar`, o `DateInput` e o `DateRangePicker` já faziam em runtime: não é mais preciso um `as unknown as Date[]`.
