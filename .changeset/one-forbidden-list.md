---
"@amfernandesinc/ui": patch
---

**Os tipos e o runtime recusam a mesma lista de escape hatches.** Antes o contrato de tipos usava uma regex e o runtime outra lista, e as duas tinham furos diferentes: em runtime, `classNames`, `styles`, `unstyled`, `modifiersClassNames` e `modifiersStyles` passavam. Agora há uma lista só, mais qualquer prop terminada em `ClassName`, `Style` ou `Styles` (como `actionButtonStyle`), e uma prop tipada `CSSProperties` é recusada qualquer que seja o nome. O `contentProps` dos overlays (`Dialog`, `AlertDialog`, `Sheet`, `Popover`, `Tooltip`, `DropdownMenu`, `Tour`) entra na mesma lista fechada de atributos HTML dos componentes, e o que vier fora dela em runtime é descartado.
