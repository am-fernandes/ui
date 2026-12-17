---
"@amfernandesinc/ui": patch
---

**Server Components importam a lib de novo.** Dois contextos internos (o dos textos de validação e o da linha clicável da `DataTable`) moravam em módulos sem `"use client"`, e o build os punha num arquivo de servidor. Num Server Component, importar a raiz do pacote, o `UIProvider`, qualquer campo ou a `DataTable` quebrava com `React.createContext is not a function` quando o bundler não descartava o código morto (o Next.js descartava, por isso o app de exemplo passava). Os contextos foram para módulos de cliente, e `defaultValidationLabels` continua importável no servidor.
