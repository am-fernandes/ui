---
"@amfernandesinc/ui": major
---

**As escalas têm tipo nomeado e não aceitam `null`.** `ButtonVariant`, `BadgeVariant`, `AlertVariant`, `ToggleVariant`, `TypographyVariant` e `SheetSide` são exportados, como já eram `IconButtonVariant` e `SkeletonVariant`; `ControlSize`, `LabelPosition` e `UseCopyToClipboardOptions` também. **Quebra:** as props `variant` (`Button`, `Badge`, `Alert`, `Toggle`, `Typography`) e `side` (`Sheet`) deixam de aceitar `null`: `<Sheet side={null}>` e `<Alert variant={null}>` compilavam e desenhavam um painel sem lado e um alerta sem ícone. **Como migrar:** tire o `null`; sem a prop, vale o padrão. Um valor que pode vir `null` passa como `variant={tom ?? undefined}`.
