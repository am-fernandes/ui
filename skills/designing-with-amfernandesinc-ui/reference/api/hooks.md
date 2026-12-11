<!-- Gerado por `bun run skill:api` a partir de src/. Não edite à mão: o teste scripts/lib/skill-api.test.ts falha se este arquivo e o código divergirem. -->

# API: Hooks

## `hooks/use-copy-to-clipboard` — `@amfernandesinc/ui/hooks/use-copy-to-clipboard`

### useCopyToClipboard

`import { useCopyToClipboard } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/hooks/use-copy-to-clipboard"`

Copies text to the clipboard and tells the user. `copy(text)` resolves to `true` when it worked. `copied` turns `true` for `resetAfter` milliseconds after a copy, so a button can swap its icon for a check. The error toast stays until it is closed (the library's `toast`). Outside a secure context (plain http), where `navigator.clipboard` does not exist, it falls back to the browser's copy command. Pass the options inline or memoised; a new object every render is fine, the hook reads them through a ref.

```ts
useCopyToClipboard(options: UseCopyToClipboardOptions = {}): { copy: (text: string) => Promise<boolean>; copied: boolean; }
```

### UseCopyToClipboardOptions

`import type { UseCopyToClipboardOptions } from "@amfernandesinc/ui"`

```ts
export interface UseCopyToClipboardOptions {
  /** Toast after a copy. `false` shows nothing. @default "Copiado!" */
  successMessage?: string | false
  /** Toast when the copy fails. `false` shows nothing. @default "Erro ao copiar" */
  errorMessage?: string | false
  /** How long `copied` stays `true`, in milliseconds. @default 2000 */
  resetAfter?: number
}
```

## `hooks/use-debounce` — `@amfernandesinc/ui/hooks/use-debounce`

### useDebounce

`import { useDebounce } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/hooks/use-debounce"`

```ts
useDebounce<T>(value: T, delay: number): T
```

## `hooks/use-is-mobile` — `@amfernandesinc/ui/hooks/use-is-mobile`

### useIsMobile

`import { useIsMobile } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/hooks/use-is-mobile"`

`true` below Tailwind's `md:` breakpoint. Same query as the CSS, so a component that switches its layout with `md:` and with this hook never disagrees. `false` on the server and while the page hydrates (the server cannot know the screen); in the browser it is right from the first render, so what renders only on one side of the breakpoint does not mount once on the wrong side first.

```ts
useIsMobile(): boolean
```

## `hooks/use-table-pagination` — `@amfernandesinc/ui/hooks/use-table-pagination`

### useTablePagination

`import { useTablePagination } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/hooks/use-table-pagination"`

Volta à página 0 quando os valores de `resetDeps` mudam, comparados pelo JSON. Set e Map viram `{}`: passe um array (`[...filtros]`). Em um array, função e `undefined` viram `null`; em um objeto, essas propriedades somem. BigInt e referência circular lançam erro no render.

```ts
useTablePagination(resetDeps: readonly unknown[]): { pageIndex: number; onPaginationChange: (updater: React.SetStateAction<PaginationState>) => void; }
```

## `hooks/use-theme` — `@amfernandesinc/ui/hooks/use-theme`

### createTheme

`import { createTheme } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/hooks/use-theme"`

```ts
createTheme({ storageKey }: ThemeOptions): Theme
```

### defaultTheme

`import { defaultTheme } from "@amfernandesinc/ui"` ou `"@amfernandesinc/ui/hooks/use-theme"`

The theme `<AppShell>` and `<UIProvider>` use when the app does not pass its own.

```ts
const defaultTheme: Theme
```

### Theme

`import type { Theme } from "@amfernandesinc/ui"`

```ts
export interface Theme {
  installTheme: () => void
  /** Stops the listeners `installTheme` added. Several providers can share one store. */
  uninstallTheme: () => void
  toggleTheme: () => void
  setPreference: (preference: ThemePreference) => void
  usePreference: () => ThemePreference
  useIsDark: () => boolean
}
```

### ThemeOptions

`import type { ThemeOptions } from "@amfernandesinc/ui"`

```ts
export interface ThemeOptions {
  storageKey: string
}
```

### ThemePreference

`import type { ThemePreference } from "@amfernandesinc/ui"`

```ts
export type ThemePreference = "light" | "dark" | "system"
```
