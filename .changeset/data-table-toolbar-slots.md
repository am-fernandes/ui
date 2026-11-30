---
"@amfernandesinc/ui": minor
---

**`DataTable`: slots na barra (`toolbarStart` e `toolbarEnd`) e busca sem `searchableColumns` com `searchable`.** `toolbarStart` aparece logo depois da busca e `toolbarEnd` antes de "Limpar filtros" e "Exportar", na mesma linha. Com `searchable`, a caixa de busca aparece sem `searchableColumns` e pesquisa todas as colunas visíveis. Sem a prop, a caixa de busca continua aparecendo só quando há `searchableColumns`, mesmo com `globalFilter` controlado.
