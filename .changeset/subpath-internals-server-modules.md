---
"@amfernandesinc/ui": major
---

**Subpaths sem peças internas, e `Breadcrumb` de novo utilizável num Server Component.**

- `@amfernandesinc/ui/hooks/use-theme` deixa de exportar `ThemeStoreProvider`, `useProvidedTheme` e `useThemeOwnedElsewhere`, peças internas do `UIProvider` e do `AppShell`. `lib/render-link` deixa de exportar `useRenderLink` e `renderLinkElement`, `hooks/use-is-mobile` deixa de exportar `MOBILE_QUERY`, e `primitives/skeleton` deixa de exportar `skeletonSizes`. Nenhum deles estava no export principal. Agora um contrato confere que cada subpath exporta só o que o export principal exporta. **Quebra:** um app que importava uma dessas peças do subpath deixa de compilar. **Como migrar:** `MOBILE_QUERY` → `useIsMobile()`; o tema → o `UIProvider` e `defaultTheme` (`usePreference`, `useIsDark`); o link do roteador → `UIProvider renderLink`; `skeletonSizes` → a prop `width`/`height` do `Skeleton`.
- `Breadcrumb` e `lib/render-link` passam a ter `"use client"`. Desde que o link do roteador passou a vir do `UIProvider` (um contexto), os dois quebravam ao serem importados num Server Component, porque lá o React não tem `createContext` nem `useContext`. A `Typography` também passa a ter `"use client"`, para mostrar o texto inteiro no tooltip quando o `truncate` corta. Um segundo contrato confere que nenhum módulo público sem `"use client"` usa hook ou contexto.
- No Next.js (App Router), o `UIProvider` com `renderLink` vai num componente seu com `"use client"`: uma função não passa de um Server Component para um de cliente. A skill mostra o `app/providers.tsx`.
