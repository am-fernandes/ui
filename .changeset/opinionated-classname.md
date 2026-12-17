---
"@amfernandesinc/ui": major
---

Nenhum componente aceita escape hatch de estilo. O que os apps repetiam vira prop; a posição e o espaço vêm dos componentes de layout (`Stack`, `Inline`, `Grid`, `PageLayout`, `FormLayout`, `FilterBar`).

**Quebra:** remova `className`, `*ClassName`, `style`, `styles`, `asChild`, `toastOptions` e `unstyled` dos componentes da lib.

- Sem `className`, `*ClassName`, `style`, `styles`, `asChild`, `toastOptions` ou `unstyled` na API pública. Em runtime, `omitStyleProps` descarta o que for passado à força, inclusive `internalClassName`, `wrapperClassName`, `fieldClassName` e as opções de estilo do toast.
- Factories CVA (`buttonVariants`, `badgeVariants`, `alertVariants`, `toggleVariants`, `typographyVariants`) e `tableStyles` saem do barrel público, e o subpath `./table-styles` sai do pacote.
- `DataTable` perde `rowClassName`, `searchClassName`, `clearFiltersClassName` e `downloadTriggerClassName`; a linha destacada vem de `rowTone` (`"default"`, `"muted"`, `"accent"`). `dateColumn` e `formattedColumn` trocam `className` por `tone` (`"default"`, `"muted"`, `"destructive"`) e `mono` (o texto da célula em fonte monoespaçada). O `popoverWidth` do `Combobox` deixa de aceitar uma classe e vira uma escala (`"trigger"`, `"sm"`, `"md"`, `"lg"`, `"auto"`).
- `Typography` ganha `tone`, `align`, `weight`, `tabular` e `truncate`.
- `Input` não ganha `width`: ele sempre ocupa a largura do container, como os demais campos. A largura vem do layout (`FormLayout`, `FilterBar`, `Grid`); o `width` nativo não se aplica a um campo de texto.
- `Button` ganha `width` (`fit` | `full`), `truncate` (uma linha só) e link via `href` no lugar de `asChild` (o roteador entra uma vez, em `UIProvider renderLink`). `Combobox`, `DateRangePicker` e `Pagination` continuam ocupando a largura do container.
- `Skeleton` ganha `width`/`height` numa escala fechada e `shape`. `Avatar` ganha `size`. `Progress` ganha `size`. `Badge` ganha `shape`. `ButtonGroup` ganha `width` (`full` | `fit`).
- `Sheet` fica só com `size` `sm`, `md` e `lg`. `Dialog`/`Popover` ganham `padding` (e `Popover` ganha `width` fechado).
- `Tabs` e `ScrollArea` ganham `fill`. `AppShell` ganha `height` (`viewport` | `container`) no lugar de `className="h-full"`.
- `Calendar` não aceita mais `buttonVariant`: as setas são sempre `ghost`, como o resto da navegação. `components`, `classNames`, `styles`, `modifiersClassNames` e `modifiersStyles` também saem (`modifiers` fica, para marcar dias); para outro conteúdo no dia, use o `Calendar` só como seleção e renderize o detalhe fora dele.
- Os demais componentes, inclusive `Separator` e `Toaster`, também não aceitam estilo customizado: posição, ícones e cores do toast são da lib.
