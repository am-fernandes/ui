---
"@amfernandesinc/ui": minor
---

Adiciona `useTablePagination(resetDeps)`: devolve `pageIndex` e `onPaginationChange` para o `DataTable` e volta à primeira página quando as dependências mudam, como filtros feitos pelo próprio app. Os apps deixam de copiar esse hook.
