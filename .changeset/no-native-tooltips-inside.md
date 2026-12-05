---
"@amfernandesinc/ui": patch
---

Os componentes da lib não abrem mais o tooltip do navegador.

- `FileUpload`: a ação do preview ("Ampliar foto.jpg", "Abrir memorial.pdf em nova aba", "Baixar notas.txt") aparece no `Tooltip` da lib, no hover e no foco pelo teclado, em vez do `title`. Um preview desabilitado não tem tooltip.
- `BarChart` e `LineChart`: o `<svg>` perde o `<title>`, que abria uma segunda dica do navegador por cima do tooltip do gráfico. O nome continua vindo do título visível (`aria-labelledby`).
- `BarChart`: o nome de categoria cortado ("Portais imobiliários (Zap…") mostra o nome inteiro no `Tooltip` da lib, e não num `<title>` do SVG.
