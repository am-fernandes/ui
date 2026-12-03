"use client"

import * as React from "react"

const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)"

export type ThemePreference = "light" | "dark" | "system"

export interface ThemeOptions {
  storageKey: string
}

export interface Theme {
  installTheme: () => void
  toggleTheme: () => void
  setPreference: (preference: ThemePreference) => void
  usePreference: () => ThemePreference
  useIsDark: () => boolean
}

export function createTheme({ storageKey }: ThemeOptions): Theme {
  const listeners = new Set<() => void>()
  let preference: ThemePreference = "system"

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
    value === "system"
      ? window.matchMedia(DARK_SCHEME_QUERY).matches
      : value === "dark"

  const commitTheme = () => {
    preference = readStoredPreference()
    applyTheme(resolveDark(preference))
  }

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
    applyTheme(resolveDark(value))
  }

  return {
    installTheme() {
      window.matchMedia(DARK_SCHEME_QUERY).addEventListener("change", commitTheme)
      commitTheme()
    },
    toggleTheme() {
      setPreference(isDarkApplied() ? "light" : "dark")
    },
    setPreference,
    usePreference() {
      return React.useSyncExternalStore(subscribe, () => preference)
    },
    useIsDark() {
      return React.useSyncExternalStore(subscribe, isDarkApplied)
    },
  }
}
