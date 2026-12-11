import { DEFAULT_THEME_STORAGE_KEY } from "@/lib/theme-init-script"
import { type Theme, createTheme, defaultTheme } from "../use-theme"

const stores = new Map<string, Theme>([[DEFAULT_THEME_STORAGE_KEY, defaultTheme]])

/**
 * One theme store per storage key, for the life of the page: a provider that
 * re-renders, or two that use the same key, share one store.
 */
export function themeForKey(storageKey: string): Theme {
  let store = stores.get(storageKey)
  if (!store) {
    store = createTheme({ storageKey })
    stores.set(storageKey, store)
  }
  return store
}
