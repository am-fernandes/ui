---
"@amfernandesinc/ui": minor
---

**Tamanhos em escalas fechadas: nenhum componente aceita mais altura ou largura em px ou CSS.** A lib decide os tamanhos, como já decidia cores e espaços.

**Quebra:**

- `DataTable maxHeight`: de `number | string` (`320`, `"50vh"`) para a nova escala `ScrollHeight` (`"sm"` 320px, `"md"` 576px, `"lg"` 768px).
- `Schedule timeGridMaxHeight`: de `number | string` para `ScrollHeight | "none"` (padrão `"md"`, os mesmos 576px de antes). `hourHeight` sai: `density="compact"` faz a hora ter 36px em vez de 48px.
- `LineChart`/`BarChart` `height`: de px para `ChartHeight` (`"sm"` 200px, `"md"` 280px, `"lg"` 360px). Sem `height`, a `BarChart` deitada continua com 36px por categoria.
- `Sparkline`: `width`/`height` saem; `size="sm"` (64×20px, numa célula) ou `"md"` (96×28px, o padrão).
- `Tree`: `indentSize` sai (o recuo é sempre 16px por nível).

**Como migrar:** troque o número pelo passo mais próximo da escala (`maxHeight={480}` → `"md"`; `height={200}` → `"sm"`). Novos: `ScrollArea maxHeight` (a mesma escala, sem um contêiner com altura no app) e a largura da coluna de rótulos à esquerda (`labelPosition="left"`) dentro de um `FormLayout`, sem `--field-label-width` no app.
