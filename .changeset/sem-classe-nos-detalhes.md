---
"@amfernandesinc/ui": minor
---

**Quatro detalhes que pediam classe no app passam a vir da lib.**

- `Progress label`: o que está rodando ("Enviando documentos") aparece acima da barra e dá nome a ela, sem um `<p id>` e um `aria-labelledby` montados no app.
- `Timeline`: um `content` em texto (uma nota, uma mensagem) mantém as quebras de linha, sem `<p className="whitespace-pre-wrap">`.
- `Collapsible`: 8px entre o gatilho e o conteúdo, dentro da parte que abre e fecha, sem `pt-3` no app.
- `AppShell brand`: um `<img>` ou `<svg>` de logo preenche a caixa da marca sozinho, sem `className="size-full"`.
