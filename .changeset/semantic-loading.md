---
"@amfernandesinc/ui": minor
---

**Carregamento pelo papel, não pela medida.**

- `loading` em `Card`, `Typography`, `Avatar` e `Badge`. Cada um desenha o próprio esqueleto no tamanho certo:
  - o `Card` mantém o título, troca o conteúdo por linhas e diz "Carregando…" uma vez;
  - a `Typography` transforma as palavras de `children` numa barra na fonte da variante;
  - o `Avatar` vira um círculo do mesmo tamanho;
  - o `Badge` vira uma pílula da largura do rótulo.
- `Skeleton variant`: `title`, `text` (com `lines`, a última mais curta), `avatar`, `control`, `button` e `block`, no lugar de escolher `width`/`height` na escala. `width`/`height` continuam, para o que foge disso, e vencem a variante. Tipo novo: `SkeletonVariant`.
