---
"@amfernandesinc/ui": minor
---

**A lib deixa de exportar utilitário de classe: `cn` sai do barrel e o subpath `@amfernandesinc/ui/lib/utils` deixa de existir.** Com `Stack`, `Inline`, `Grid`, `FormLayout`, `FilterBar`, `List`, `Table`, `DescriptionList`, `KpiCard` e `PageLayout`, uma tela inteira se monta sem classe, e um utilitário de classe na lib só convidava a montar visual fora do sistema.

**Quebra:** `import { cn } from "@amfernandesinc/ui"` (e de `/lib/utils`) não compila mais.

**Como migrar:** troque cada `cn(...)` pelo componente que faz aquilo (a tabela **O visual é da lib** no skill). Uma área que a lib ainda não cobre (um mapa, um editor) usa o `clsx` do próprio app, só os tokens da lib, e uma linha `biome-ignore lint/plugin: <motivo>`. Ela é também um pedido de componente para a lib.
