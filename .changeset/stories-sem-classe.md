---
"@amfernandesinc/ui": patch
---

**As stories são escritas como um app escreve.** O "Show code" do Storybook não mostra mais `className` nem `style`: o layout vem de `Stack`, `Inline`, `Grid`, `FormLayout` e `PageLayout`, o texto de `Typography`, e a largura em que a story aparece fica num decorator. O que vem de fora da lib (o `Link` do roteador, um mapa, a barra da janela do Electron) aparece como um componente com nome, como no app. Um contrato roda o `lint/amf-ui.grit` em todas as stories e não aceita nenhum aviso nem `biome-ignore`.
