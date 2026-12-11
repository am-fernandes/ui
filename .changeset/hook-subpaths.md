---
"@amfernandesinc/ui": minor
---

**`useCopyToClipboard`, `useDebounce` e `useTablePagination` ganham subpath**, como os outros hooks: `@amfernandesinc/ui/hooks/use-copy-to-clipboard`, `…/hooks/use-debounce` e `…/hooks/use-table-pagination`. O arquivo já ia no pacote, mas sem entrada em `exports` não resolvia.
