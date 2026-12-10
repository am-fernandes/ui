---
"@amfernandesinc/ui": minor
---

**Uma palavra para cada escala.**

- **Quebra:** o `EmptyState` troca o booleano `compact` por `density="compact"`, a mesma prop da `DataTable`. Em runtime, um `compact` antigo ainda vale, com aviso no console fora de produção.
- O `Dialog` ganha `padding="compact"` (16px, e o X acompanha), na escala do `Card` e do `Popover` (`"default"`, `"compact"`, `"none"`).
- `headingLevel` aceita de 1 a 6 em todos os componentes (`Card`, `Accordion`, `Schedule` e `EmptyState`). Antes, uns aceitavam 1 e outros não.
- Novos tipos exportados: `HeadingLevel` e `Density`.
