import { DocsContainer, type DocsContainerProps } from "@storybook/addon-docs/blocks"
import * as React from "react"
import { GLOBALS_UPDATED } from "storybook/internal/core-events"
import type { Globals } from "storybook/internal/types"

import { docsDark, docsLight } from "./theme"

/** The toolbar's dark theme (`withThemeByClassName` in preview.tsx). */
const DARK = "Escuro"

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
    <DocsContainer {...props} context={context} theme={dark ? docsDark : docsLight}>
      {children}
    </DocsContainer>
  )
}
