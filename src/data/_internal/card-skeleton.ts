import type * as React from "react"

/**
 * The skeleton a component built on `Card` draws while it loads, in the
 * shape of its own content (`KpiCard`: the number and the note), in place of
 * the card's generic lines. Not a public prop: only the library holds the
 * symbol, and React leaves symbol keys out of the DOM.
 */
export const cardSkeleton: unique symbol = Symbol("cardSkeleton")

export function readCardSkeleton(props: object): React.ReactNode | undefined {
  return (props as { [cardSkeleton]?: React.ReactNode })[cardSkeleton]
}
