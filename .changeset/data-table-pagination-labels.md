---
"@amfernandesinc/ui": patch
---

`DataTable`: a paginação do rodapé usa o `labels.pagination` do `UIProvider`. Antes, os textos padrão da tabela ("Página anterior", "Próxima página", "Linhas por página") passavam por cima dele. A ordem agora é: textos da tabela, `labels.pagination` do app, `labels.dataTable` do app e `labels` da tabela, cada `pagination` somando ao anterior.
