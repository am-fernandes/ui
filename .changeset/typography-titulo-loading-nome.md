---
"@amfernandesinc/ui": patch
---

**Título em `loading` tem nome para o leitor de tela.** Uma `Typography` de título (`h1` a `h6`) com `loading` só tinha a barra de skeleton, escondida do leitor de tela, e aparecia como um título vazio na lista de títulos. Agora ela se chama "Carregando…" enquanto carrega, o mesmo texto do `SkeletonGroup`, trocável em `labels.skeleton.loading` no `UIProvider`; num `SkeletonGroup`, o grupo continua dizendo "Carregando…" uma vez só. Parágrafos e legendas em `loading` não mudam.
