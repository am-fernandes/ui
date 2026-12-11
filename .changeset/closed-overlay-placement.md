---
"@amfernandesinc/ui": minor
---

**Proporção, distância e espera são da lib.** **Quebra:** `Image` e `Video` recebem `aspectRatio` numa escala fechada (`"1:1"`, `"4:3"`, `"3:2"`, `"16:9"`, `"3:4"`, `"9:16"`, o tipo `AspectRatio`) no lugar de um número. `Tooltip`, `Popover` e `DropdownMenu` deixam de aceitar `sideOffset`, e o `Popover` deixa de aceitar `collisionPadding`: o painel fica sempre a 4px do gatilho e a 8px das bordas da tela, como já faziam `Select` e os menus. `Tooltip` deixa de aceitar `delayDuration`: a espera no hover é sempre 200ms (o foco pelo teclado abre na hora). **Como migrar:** troque `aspectRatio={16 / 9}` por `aspectRatio="16:9"` (e `{4 / 3}` por `"4:3"`, `{1}` por `"1:1"`); apague `sideOffset`, `collisionPadding` e `delayDuration`.
