---
"@amfernandesinc/ui": patch
---

**O lint de CSS pega só os tokens da lib.** Nas famílias de nome comum, `amf-ui-css.grit` recusa só os nomes que a lib define (`--sidebar`, `--z-modal`, `--font-sans`…): `--sidebar-width`, `--z-header`, `--text-intro` ou `--container-max` no `:root` do app voltam a passar. Dentro do `@theme` do Tailwind, um nome novo nesses espaços (`--font-marca`, `--shadow-cartao`) continua erro, porque vira utilitário ao lado dos da lib. Classes com mais de uma variante (`.dark\:md\:text-muted-foreground`) também são pegas, e nomes que só começam igual a uma classe da lib (`.subtext-info`) não.
