---
"@amfernandesinc/ui": minor
---

**`actionsColumn` na `DataTable`.** A coluna de ações de uma linha (um `DropdownMenu`, um `IconButton`) fica na borda direita, não ordena e fica fora do arquivo exportado. O cabeçalho "Ações" é lido pelo leitor de tela e não aparece na tela. Ele vem do novo `labels.actions` da tabela, que também se troca no `UIProvider`. Substitui um `header: () => <span className="sr-only">Ações</span>` escrito no app.
