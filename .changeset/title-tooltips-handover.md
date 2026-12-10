---
"@amfernandesinc/ui": patch
---

**`TitleTooltips` não para mais de funcionar quando uma segunda instância sai da tela.** Com dois montados (um `UIProvider` de página dentro do da raiz, por exemplo), o que montava primeiro assumia; quando ele desmontava, o outro nunca assumia, e o navegador voltava a mostrar o próprio balão até recarregar a página. Agora as instâncias ficam numa fila: só a primeira escuta a página, e a próxima assume quando ela sai.
