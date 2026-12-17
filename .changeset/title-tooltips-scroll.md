---
"@amfernandesinc/ui": patch
---

**O tooltip do `TitleTooltips` só fecha com o scroll que move o elemento.** Antes qualquer scroll da página fechava, inclusive o de um log que rola sozinho e o que o próprio navegador faz para mostrar o elemento focado pelo teclado, que fechava o tooltip no instante em que abria. Agora, aberto pelo ponteiro, ele fecha quando a página ou um container em volta do elemento rola. Aberto pelo teclado, acompanha o elemento.
