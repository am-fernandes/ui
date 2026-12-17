# Apps consumidores

Dois apps mínimos que usam a lib como um app de verdade: instalada do
tarball do `npm pack`, com Tailwind v4, o CSS de entrada e o `biome.json`
que a skill ensina. `bun run test:consumer` (em `scripts/consumer-smoke.ts`)
copia cada um para uma pasta temporária, instala, faz o build, roda o lint
do app e abre a página num navegador.

- `vite/`: SPA com `@tailwindcss/vite`.
- `next/`: Next.js App Router com `@tailwindcss/postcss`; a página é um
  Server Component que importa a lib, com uma parte `"use client"`.

O código em `src/` e `app/` tem de passar no lint do app sem nenhum aviso;
o de `lint-bad/` tem de ser recusado.

Os apps não têm lockfile de propósito: cada execução instala o que um app novo
receberia hoje, dentro das majors fixadas no `package.json`. Uma versão nova de
uma dependência pode, por isso, quebrar o CI sem mudança na lib.
