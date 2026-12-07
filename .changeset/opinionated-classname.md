---
"@amfernandesinc/ui": minor
---

Nenhum componente aceita `className`. O que os apps repetiam vira prop; o resto fica no elemento do próprio app.

- `Typography` ganha `tone` (`default`, `muted`, `destructive`) e `align` (`start`, `center`, `end`).
- `Input` ganha `width` (`fit` ou `full`). `full` aplica `w-full` e `flex-1` no campo.
- `Skeleton` ganha `width` e `height` numa escala fechada, com `full`. Fora dela o tamanho não existe.
- `Sheet` fica só com `size` `sm`, `md` e `lg`.
- `Badge` não aceita `className`. A cor continua na `variant`; categoria continua no `Token`.
- `Button`, `Combobox`, `DateRangePicker` e `Pagination` ganham `width` (`fit` ou `full`) e não aceitam `className`.
- `Tabs` e `ScrollArea` ganham `fill` e não aceitam `className`.
- Os demais componentes, inclusive `Separator`, também não aceitam `className`.
