---
"@amfernandesinc/ui": minor
---

Nenhum componente aceita escape hatch de estilo. O que os apps repetiam vira prop; o resto fica no elemento do próprio app.

**Quebra:** remova `className`, `*ClassName`, `style`, `styles`, `asChild`, `toastOptions` e `unstyled` dos componentes da lib.

- Sem `className`, `*ClassName`, `style`, `styles`, `asChild`, `toastOptions` ou `unstyled` na API pública. Em runtime, `omitStyleProps` descarta o que for passado à força, inclusive `internalClassName`, `wrapperClassName`, `fieldClassName` e as opções de estilo do toast.
- Factories CVA (`buttonVariants`, `badgeVariants`, `alertVariants`, `typographyVariants`) e `tableStyles` saem do barrel público.
- `Typography` ganha `tone`, `align`, `weight`, `tabular` e `truncate`.
- `Input` não ganha `width`: ele sempre ocupa a largura do container, como os demais campos. Largura fica no wrapper do app; o `width` nativo não se aplica a um campo de texto.
- `Button` ganha `width` (`fit` | `full`), `truncate` (uma linha só) e link via `href`/`renderLink` no lugar de `asChild`. `Combobox`, `DateRangePicker` e `Pagination` continuam ocupando a largura do container.
- `Skeleton` ganha `width`/`height` numa escala fechada e `shape`. `Avatar` ganha `size`. `Progress` ganha `size`. `Badge` ganha `shape`. `ButtonGroup` ganha `width` (`full` | `fit`).
- `Sheet` fica só com `size` `sm`, `md` e `lg`. `Dialog`/`Popover` ganham `padding` (e `Popover` ganha `width` fechado).
- `Tabs` e `ScrollArea` ganham `fill`. `AppShell` ganha `height` (`viewport` | `container`) no lugar de `className="h-full"`.
- `Calendar` não aceita mais `buttonVariant`: as setas são sempre `ghost`, como o resto da navegação. `components`, `classNames`, `styles`, `modifiersClassNames` e `modifiersStyles` também saem (`modifiers` fica, para marcar dias); para outro conteúdo no dia, use o `Calendar` só como seleção e renderize o detalhe fora dele.
- Os demais componentes, inclusive `Separator` e `Toaster`, também não aceitam estilo customizado: posição, ícones e cores do toast são da lib.
