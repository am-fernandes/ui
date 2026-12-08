"use client"

import * as React from "react"

import { type Theme, ThemeStoreProvider, defaultTheme } from "@/hooks/use-theme"
import { Toaster, type ToasterProps } from "./sonner"
import { TitleTooltips, type TitleTooltipsProps } from "./title-tooltips"

export interface UIProviderProps {
  children: React.ReactNode
  /**
   * Theme store installed on mount (`installTheme()`) and shared with
   * `<AppShell>` so the shell uses the same key automatically. Defaults to
   * `defaultTheme` (`amf-ui:theme`). Pass `false` when another manager
   * (`next-themes`) owns the `dark` class on `<html>`.
   * @default defaultTheme
   */
  theme?: Theme | false
  /**
   * Mount `<Toaster />` at the root. Pass an object to configure it
   * (`richColors`, `closeButton`, `labels`), or `false` to disable.
   * @default true
   */
  toaster?: boolean | ToasterProps
  /**
   * Mount `<TitleTooltips />` at the root so every native `title="…"` renders
   * in the library's `Tooltip`. Pass an object to configure `delayDuration`,
   * or `false` to disable.
   * @default true
   */
  titleTooltips?: boolean | TitleTooltipsProps
}

/**
 * Single root setup for `@amfernandesinc/ui`. Mount once at the root of the
 * app to install the theme store, mount `<Toaster />` and `<TitleTooltips />`,
 * and provide the theme store to `<AppShell>` automatically.
 */
function UIProvider({
  children,
  theme = defaultTheme,
  toaster = true,
  titleTooltips = true,
}: UIProviderProps) {
  React.useEffect(() => {
    if (theme === false) return
    theme.installTheme()
    return () => theme.uninstallTheme()
  }, [theme])

  const toasterProps = typeof toaster === "object" ? toaster : undefined
  const titleTooltipsProps = typeof titleTooltips === "object" ? titleTooltips : undefined

  return (
    <ThemeStoreProvider theme={theme === false ? null : theme}>
      {children}
      {toaster !== false ? <Toaster {...toasterProps} /> : null}
      {titleTooltips !== false ? <TitleTooltips {...titleTooltipsProps} /> : null}
    </ThemeStoreProvider>
  )
}

UIProvider.displayName = "UIProvider"

export { UIProvider }
