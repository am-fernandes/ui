---
"@amfernandesinc/ui": minor
---

Carregamento no formato exato do conteúdo:

- Novo `SkeletonText`: o próprio texto, invisível, sobre o fundo do skeleton. A barra tem a largura do texto real e quebra onde ele quebraria, sem largura à mão. É um `<span>`, então cabe dentro de `<p>`, título, rótulo e botão, onde o `Skeleton` (um `<div>`) quebrava o HTML.
- `AppShell` ganha `loading`: as peças do próprio shell viram skeletons nos mesmos lugares e saem da ordem do Tab. São elas o botão de recolher, o botão de menu do celular, cada item de `items` (bloco do ícone e barra da largura do rótulo) e o `brandText` em texto. Antes, o "Recolher menu" ficava como texto na tela de carregamento.
