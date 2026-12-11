---
"@amfernandesinc/ui": minor
---

**Ícone, separador e lista curta sem classe.** O que as stories ainda pediam ao app em classes passa a ser da lib:

- `Badge icon={CheckCircle2}`: o ícone antes do rótulo, com 12px e escondido do leitor de tela (a mesma palavra do `Token`).
- O `Input` dimensiona o ícone de `leadingIcon` e `trailingIcon` (16px), e o `Avatar`, o ícone do `fallback` (metade do avatar): sem `className="size-4"` no ícone.
- O `Separator` vertical estica na altura da linha de um `Inline`, sem um contêiner de altura definida.
- A escala `ScrollHeight` ganha `xs` (192px), para uma lista curta num `Popover`: `ScrollArea maxHeight="xs"`.
- Um campo direto no `navbar` do `AppShell` (a busca) para em 320px, sem `<div className="w-80">` em volta.
- O título do `Collapsible` alinha um avatar ou um ícone ao lado do texto.
