---
"@amfernandesinc/ui": patch
---

**`FileUpload` mostra uma mensagem só quando o app passa `error`.** Num envio barrado com a lista vazia, o campo mostrava o `error` do app e também `labels.requiredError`, em dois alertas. Agora o `error` do app tem prioridade, como em todos os outros campos.
