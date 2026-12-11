import type { DocsContainerProps } from "@storybook/addon-docs/blocks"
import * as React from "react"
import { GLOBALS_UPDATED } from "storybook/internal/core-events"
import type { Globals } from "storybook/internal/types"

/** The toolbar's dark theme (`withThemeByClassName` in preview.tsx). */
const DARK = "Escuro"

/**
 * Storybook's own container, with the two themes, loaded when a docs page
 * opens. Imported statically, the docs blocks join the preview's main chunk,
 * and the CI build then emits `import(null)` in Storybook's DocsRenderer:
 * every docs page came out blank. Loaded here, they stay in their own chunk,
 * as without this container.
 */
const LazyContainer = React.lazy(async () => {
  const [{ DocsContainer }, { docsDark, docsLight }] = await Promise.all([
    import("@storybook/addon-docs/blocks"),
    import("./theme"),
  ])
  function Container({
    dark,
    ...props
  }: React.PropsWithChildren<DocsContainerProps & { dark: boolean }>) {
    return <DocsContainer {...props} theme={dark ? docsDark : docsLight} />
  }
  return { default: Container }
})

/**
 * The theme chosen when the page opened: the preview store's, else the
 * `globals=theme:…` of the URL. The store is not part of the typed context.
 */
function initialTheme(context: DocsContainerProps["context"]): unknown {
  const store = (context as unknown as { store?: { userGlobals?: { get?: () => Globals } } }).store
  const fromStore = store?.userGlobals?.get?.().theme
  if (fromStore !== undefined) return fromStore
  const globals = new URLSearchParams(window.location.search).get("globals") ?? ""
  return globals.match(/(?:^|;)theme:([^;]+)/)?.[1]
}

/**
 * The docs page follows the toolbar's theme, as the stories do: its text,
 * the props table and the code take the lib's dark palette. An MDX page
 * with no story turns `dark` on too: the theme decorator only runs when a
 * story renders.
 */
export function ThemedDocsContainer({
  children,
  context,
  ...props
}: React.PropsWithChildren<DocsContainerProps>) {
  const [dark, setDark] = React.useState(() => initialTheme(context) === DARK)

  React.useEffect(() => {
    const onGlobals = ({ globals }: { globals: Globals }) => setDark(globals.theme === DARK)
    context.channel.on(GLOBALS_UPDATED, onGlobals)
    return () => context.channel.off(GLOBALS_UPDATED, onGlobals)
  }, [context])

  React.useEffect(() => {
    document.documentElement.classList.toggle("dark", dark)
  }, [dark])

  return (
    <React.Suspense fallback={null}>
      <LazyContainer {...props} context={context} dark={dark}>
        {children}
      </LazyContainer>
    </React.Suspense>
  )
}
