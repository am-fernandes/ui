"use client"

import * as React from "react"

const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)"

type ThemePreference = "light" | "dark" | "system"

export interface ThemeOptions {
  storageKey: string
}

export interface Theme {
  installTheme: () => void
  toggleTheme: () => void
  useIsDark: () => boolean
}

export function createTheme({ storageKey }: ThemeOptions): Theme {
  const listeners = new Set<() => void>()

  const readPreference = (): ThemePreference => {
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

  const commitTheme = () => {
    const preference = readPreference()
    applyTheme(
      preference === "system"
        ? window.matchMedia(DARK_SCHEME_QUERY).matches
        : preference === "dark",
    )
  }

  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }

  return {
    installTheme() {
      window.matchMedia(DARK_SCHEME_QUERY).addEventListener("change", commitTheme)
      commitTheme()
    },
    toggleTheme() {
      const dark = !isDarkApplied()
      try {
        window.localStorage.setItem(storageKey, dark ? "dark" : "light")
      } catch (error) {
        console.warn("Não foi possível salvar a preferência de tema.", error)
      }
      applyTheme(dark)
    },
    useIsDark() {
      return React.useSyncExternalStore(subscribe, isDarkApplied)
    },
  }
}
