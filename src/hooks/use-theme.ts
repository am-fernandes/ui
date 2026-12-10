"use client"

import * as React from "react"

import { DEFAULT_THEME_STORAGE_KEY } from "@/lib/theme-init-script"

export { DEFAULT_THEME_STORAGE_KEY }

const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)"

export type ThemePreference = "light" | "dark" | "system"

export interface ThemeOptions {
  storageKey: string
}

export interface Theme {
  installTheme: () => void
  /** Stops the listeners `installTheme` added. Several providers can share one store. */
  uninstallTheme: () => void
  toggleTheme: () => void
  setPreference: (preference: ThemePreference) => void
  usePreference: () => ThemePreference
  useIsDark: () => boolean
}

export function createTheme({ storageKey }: ThemeOptions): Theme {
  const listeners = new Set<() => void>()
  let preference: ThemePreference = "system"
  let installs = 0
  let mediaQuery: MediaQueryList | undefined

  const readStoredPreference = (): ThemePreference => {
    try {
      const stored = window.localStorage.getItem(storageKey)
      return stored === "light" || stored === "dark" ? stored : "system"
    } catch {
      return "system"
    }
  }

  const isDarkApplied = () => document.documentElement.classList.contains("dark")

  const applyTheme = (dark: boolean) => {
    document.documentElement.classList.toggle("dark", dark)
    for (const listener of listeners) listener()
  }

  const resolveDark = (value: ThemePreference) =>
    value === "system" ? window.matchMedia(DARK_SCHEME_QUERY).matches : value === "dark"

  const applyPreference = () => applyTheme(resolveDark(preference))

  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }

  const setPreference = (value: ThemePreference) => {
    preference = value
    try {
      window.localStorage.setItem(storageKey, value)
    } catch (error) {
      console.warn("Não foi possível salvar a preferência de tema.", error)
    }
    applyPreference()
  }

  const syncFromOtherTab = (event: StorageEvent) => {
    if (event.key === null || event.key === storageKey) {
      preference = readStoredPreference()
      applyPreference()
    }
  }

  return {
    installTheme() {
      installs += 1
      if (installs > 1) return
      preference = readStoredPreference()
      mediaQuery = window.matchMedia(DARK_SCHEME_QUERY)
      mediaQuery.addEventListener("change", applyPreference)
      window.addEventListener("storage", syncFromOtherTab)
      applyPreference()
    },
    uninstallTheme() {
      if (installs === 0) return
      installs -= 1
      if (installs > 0) return
      mediaQuery?.removeEventListener("change", applyPreference)
      mediaQuery = undefined
      window.removeEventListener("storage", syncFromOtherTab)
    },
    toggleTheme() {
      setPreference(isDarkApplied() ? "light" : "dark")
    },
    setPreference,
    usePreference() {
      return React.useSyncExternalStore<ThemePreference>(
        subscribe,
        () => preference,
        () => "system",
      )
    },
    useIsDark() {
      return React.useSyncExternalStore(subscribe, isDarkApplied, () => false)
    },
  }
}

/** The theme `<AppShell>` and `<UIProvider>` use when the app does not pass its own. */
export const defaultTheme = createTheme({ storageKey: DEFAULT_THEME_STORAGE_KEY })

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
