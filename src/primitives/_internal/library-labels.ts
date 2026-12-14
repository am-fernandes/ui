"use client"

import * as React from "react"

import type { UIProviderLabels } from "../../overlays/ui-provider"

type LabelGroup = Record<string, unknown>

/** The texts the app gave to `<UIProvider labels>`, under each component's key. */
export const LibraryLabelsContext = React.createContext<UIProviderLabels>({})

/**
 * The app's texts for one component (`dataTable`, `pagination`…). Each
 * component merges, in order: its pt-BR defaults, these, its own `labels`.
 */
export function useLibraryLabels<K extends keyof UIProviderLabels>(key: K): UIProviderLabels[K] {
  return React.useContext(LibraryLabelsContext)[key]
}

type Opaque = ((...args: never[]) => unknown) | React.ReactElement | readonly unknown[]

type LabelLayer<T> = {
  [K in keyof T]?: NonNullable<T[K]> extends Opaque
    ? T[K]
    : NonNullable<T[K]> extends object
      ? LabelLayer<NonNullable<T[K]>>
      : T[K]
}

export function mergeLabels<T extends object>(
  base: T,
  ...layers: (NoInfer<LabelLayer<T>> | undefined)[]
): T {
  return layers.reduce<T>(
    (merged, layer) => (layer === undefined ? merged : mergeLayer(merged, layer)),
    base,
  )
}

function mergeLayer<T extends object>(outer: T, inner: object): T {
  const merged = { ...outer } as LabelGroup
  for (const [key, value] of Object.entries(inner)) {
    if (value === undefined) continue
    const base = merged[key]
    merged[key] = isLabelGroup(base) && isLabelGroup(value) ? mergeLayer(base, value) : value
  }
  return merged as T
}

function isLabelGroup(value: unknown): value is LabelGroup {
  return (
    typeof value === "object" &&
    value !== null &&
    Object.getPrototypeOf(value) === Object.prototype &&
    !React.isValidElement(value)
  )
}
