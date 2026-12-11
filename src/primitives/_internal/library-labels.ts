"use client"

import * as React from "react"

import type { UIProviderLabels } from "../../overlays/ui-provider"

/** The texts the app gave to `<UIProvider labels>`, under each component's key. */
export const LibraryLabelsContext = React.createContext<UIProviderLabels>({})

/**
 * The app's texts for one component (`dataTable`, `pagination`…). Each
 * component merges, in order: its pt-BR defaults, these, its own `labels`.
 */
export function useLibraryLabels<K extends keyof UIProviderLabels>(key: K): UIProviderLabels[K] {
  return React.useContext(LibraryLabelsContext)[key]
}
