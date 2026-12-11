---
"@amfernandesinc/ui": minor
---

**`Calendar` repassa ao react-day-picker só uma lista fechada de props.** Ficam a seleção (`mode`, `selected`, `onSelect`, `required`, `min`, `max`, `excludeDisabled`, `resetOnSelect`), os meses (`month`, `defaultMonth`, `onMonthChange`, `startMonth`, `endMonth`, `numberOfMonths`, `showOutsideDays`, `captionLayout`), os dias desligados ou marcados (`disabled`, `disabledDays`, `modifiers`, `today`), `labels`, `autoFocus`, `id`, `title`, `aria-*` e `data-*`.

**Quebra:** saem `locale`, `timeZone`, `weekStartsOn`, `formatters`, `dateLib`, `numerals`, `ISOWeek`, `broadcastCalendar` (o calendário é pt-BR em São Paulo, começando no domingo), `footer`, `animate`, `fixedWeeks`, `showWeekNumber`, `hideWeekdays`, `hideNavigation`, `disableNavigation`, `navLayout`, `reverseMonths`, `hidden` e os eventos por dia (`onDayClick`, `onDayFocus`…). Em runtime, qualquer outra prop é descartada. `modifiers` continua, sem efeito visual: o nome do dia chega a `labels.labelDayButton(data, modifiers)` (um "feriado" no nome acessível) e ao `onSelect`.
