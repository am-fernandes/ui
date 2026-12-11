"use client"

import * as React from "react"

import { type Theme, defaultTheme } from "../use-theme"

/** `undefined`: no `UIProvider`. `null`: a `UIProvider theme={false}`, another manager owns the theme. */
const ThemeContext = React.createContext<Theme | null | undefined>(undefined)

/** Internal context provider used by `UIProvider` so `AppShell` inherits the app's theme store. */
export function ThemeStoreProvider({
  theme,
  children,
}: {
  theme: Theme | null
  children: React.ReactNode
}) {
  return React.createElement(ThemeContext.Provider, { value: theme }, children)
}

/** Returns the `Theme` from `<UIProvider>`, falling back to `defaultTheme`. */
export function useProvidedTheme(): Theme {
  return React.useContext(ThemeContext) ?? defaultTheme
}

/**
 * Whether a `<UIProvider theme={false}>` said that another manager
 * (`next-themes`) owns the `dark` class: the library then draws no theme
 * control of its own.
 */
export function useThemeOwnedElsewhere(): boolean {
  return React.useContext(ThemeContext) === null
}

/** Whether a `<UIProvider>` is above (whatever its `theme`). */
export function useInUIProvider(): boolean {
  return React.useContext(ThemeContext) !== undefined
}
