---
"@amfernandesinc/ui": patch
---

`DataTable`: o ícone de busca volta a aparecer. Ele ficava posicionado por fora do `Input`, e a caixa do campo (`relative`, com fundo `bg-card`) o cobria, deixando só o espaço em branco. Agora o ícone vai no `leadingIcon` do `Input`, dentro da caixa, e continua pulsando durante o `loading`.
