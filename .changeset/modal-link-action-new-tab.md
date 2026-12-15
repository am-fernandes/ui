---
"@amfernandesinc/ui": patch
---

**Ctrl, ⌘, Shift ou Alt-clique numa ação com `href` deixa o `Dialog` e o `Sheet` abertos.** O navegador abre o link em outra aba ou janela, e a aba atual fica como estava, com o formulário preenchido. Antes, o modal fechava. O clique simples continua fechando o modal. Como nos links do `AppShell`, o `onClick` da ação não roda nesse clique.
