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

export function mergeLabels<T extends object>(base: T, ...layers: (object | undefined)[]): T {
  return layers.reduce<T>(
    (merged, layer) => (layer === undefined ? merged : mergeLayer(merged, layer)),
    base,
  )
}

function mergeLayer<T extends object>(outer: T, inner: object): T {
  const merged = { ...outer } as Record<string, unknown>
  for (const [key, value] of Object.entries(inner)) {
    if (value === undefined) continue
    const base = merged[key]
    merged[key] =
      base && value && typeof base === "object" && typeof value === "object"
        ? mergeLayer(base, value)
        : value
  }
  return merged as T
}
