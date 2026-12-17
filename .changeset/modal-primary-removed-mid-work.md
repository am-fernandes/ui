---
"@amfernandesinc/ui": patch
---

**`Dialog` e `Sheet` não ficam travados quando a `primaryAction` some no meio da Promise.** Num assistente que passa para a etapa seguinte e tira a ação principal enquanto o `onClick` ainda trabalha, o X, o Esc, o clique fora e a `secondaryAction` ficavam desabilitados para sempre, e o usuário não tinha como sair. Agora tudo volta a funcionar assim que a ação sai da tela. O modal não fecha sozinho quando a Promise da ação que saiu termina: a etapa nova decide.
