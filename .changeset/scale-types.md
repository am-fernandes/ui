---
"@amfernandesinc/ui": minor
---

**As escalas têm tipo nomeado e não aceitam `null`.** `ButtonVariant`, `BadgeVariant`, `AlertVariant`, `ToggleVariant`, `TypographyVariant` e `SheetSide` são exportados, como já eram `IconButtonVariant` e `SkeletonVariant`; `ControlSize`, `LabelPosition` e `UseCopyToClipboardOptions` também. As props `variant` e `side` deixam de aceitar `null`: `<Sheet side={null}>` e `<Alert variant={null}>` compilavam e desenhavam um painel sem lado e um alerta sem ícone.
