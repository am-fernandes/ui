"use client"

import * as React from "react"

import { ThemeStoreProvider } from "@/hooks/_internal/theme-context"
import { type Theme, defaultTheme } from "@/hooks/use-theme"
import { LinkProvider, type RenderLink } from "@/lib/render-link"
import {
  type ValidationLabels,
  ValidationLabelsContext,
  defaultValidationLabels,
} from "../primitives/_internal/validation-labels"
import { Toaster, type ToasterProps } from "./sonner"
import { TitleTooltips, type TitleTooltipsProps } from "./title-tooltips"

/** Texts the whole app shares, swapped once at the root. */
export interface UIProviderLabels {
  /**
   * What a field says when the browser stops a submit on it ("Preencha este
   * campo.", "Escolha uma opção."). Defaults in `defaultValidationLabels`.
   */
  validation?: Partial<ValidationLabels>
}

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
  /**
   * Your router's link, for every link of the library: `Button`, `Badge` and
   * `Token` with `href`, `Breadcrumb`, `Pagination` and the `AppShell` items.
   * A click then navigates without reloading the page. Pass every prop on:
   * they carry the classes, `aria-current` and the click handler.
   *
   * React Router: `renderLink={({ href, ...props }) => <Link to={href} {...props} />}`.
   * Next.js: `renderLink={(props) => <Link {...props} />}`.
   * Without it, links are plain `<a>`.
   */
  renderLink?: RenderLink
  /** Texts the whole app shares (`validation`). The library's pt-BR by default. */
  labels?: UIProviderLabels
}

/** Set inside a `UIProvider`: a nested one adds nothing. */
const InsideUIProvider = React.createContext(false)

/**
 * Single root setup for `@amfernandesinc/ui`. Mount once at the root of the
 * app to install the theme store, mount `<Toaster />` and `<TitleTooltips />`,
 * and provide the theme store to `<AppShell>` automatically.
 */
function UIProvider(props: UIProviderProps) {
  const nested = React.useContext(InsideUIProvider)
  React.useEffect(() => {
    if (nested && process.env.NODE_ENV !== "production") {
      console.warn(
        "[UIProvider] is nested inside another one: only the outermost sets up the library. Mount one, at the root.",
      )
    }
  }, [nested])
  // A second provider (a page, a story decorator) would install the theme
  // twice and mount a second toaster: the outermost one already did.
  if (nested) return <>{props.children}</>
  return <RootUIProvider {...props} />
}

function RootUIProvider({
  children,
  theme = defaultTheme,
  toaster = true,
  titleTooltips = true,
  renderLink,
  labels,
}: UIProviderProps) {
  React.useEffect(() => {
    if (theme === false) return
    theme.installTheme()
    return () => theme.uninstallTheme()
  }, [theme])

  const validation = labels?.validation
  const validationLabels = React.useMemo(
    () => (validation ? { ...defaultValidationLabels, ...validation } : defaultValidationLabels),
    [validation],
  )
  const toasterProps = typeof toaster === "object" ? toaster : undefined
  const titleTooltipsProps = typeof titleTooltips === "object" ? titleTooltips : undefined

  return (
    <InsideUIProvider.Provider value={true}>
      <ThemeStoreProvider theme={theme === false ? null : theme}>
        <LinkProvider renderLink={renderLink}>
          <ValidationLabelsContext.Provider value={validationLabels}>
            {children}
            {toaster !== false ? <Toaster {...toasterProps} /> : null}
            {titleTooltips !== false ? <TitleTooltips {...titleTooltipsProps} /> : null}
          </ValidationLabelsContext.Provider>
        </LinkProvider>
      </ThemeStoreProvider>
    </InsideUIProvider.Provider>
  )
}

UIProvider.displayName = "UIProvider"

export { UIProvider }
