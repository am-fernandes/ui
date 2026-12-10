---
"@amfernandesinc/ui": minor
---

**`Typography` ganha `variant="section"`, o título de painel da lib.** Os títulos de `Card`, `Dialog`, `Sheet`, `AlertDialog` e `Schedule` eram `text-lg font-semibold`, um tamanho que a `Typography` não tinha. Um painel do app não conseguia ter o mesmo título com a API pública. Agora existe `section` (18px, semibold, `<h3>` por padrão), e os cinco componentes usam a mesma escala. O `Dialog`, o `Sheet` e o `AlertDialog` passam a ter a altura de linha do título do `Card` (`leading-snug`).
