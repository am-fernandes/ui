---
"@amfernandesinc/ui": minor
---

Nenhum componente aceita escape hatch de estilo. O que os apps repetiam vira prop; o resto fica no elemento do próprio app.

- Sem `className`, `*ClassName`, `style`, `styles`, `asChild`, `toastOptions` ou `unstyled` na API pública. Em runtime, `omitStyleProps` descarta o que for passado à força.
- Factories CVA (`buttonVariants`, `badgeVariants`, `alertVariants`, `typographyVariants`) e `tableStyles` saem do barrel público.
- `Typography` ganha `tone`, `align`, `weight`, `tabular` e `truncate`.
- `Input` ganha `width` (`fit` | `full`). `full` é `w-full min-w-0`, sem `flex-1`.
- `Button`, `Combobox`, `DateRangePicker` e `Pagination` ganham `width` (`fit` | `full`) sem `className`. `Button` também ganha `truncate` (uma linha só) e link via `href`/`renderLink` no lugar de `asChild`.
- `Skeleton` ganha `width`/`height` numa escala fechada e `shape`. `Avatar` ganha `size`. `Progress` ganha `size`. `Badge` ganha `shape`.
- `Sheet` fica só com `size` `sm`, `md` e `lg`. `Dialog`/`Popover` ganham `padding` (e `Popover` ganha `width` fechado).
- `Tabs` e `ScrollArea` ganham `fill`. `AppShell` ganha `height` (`viewport` | `container`) no lugar de `className="h-full"`.
- Os demais componentes, inclusive `Separator` e `Toaster`, também não aceitam estilo customizado: posição, ícones e cores do toast são da lib.
