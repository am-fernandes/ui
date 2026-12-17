import type * as React from "react"

import type { ClosedDomProps } from "../../primitives/_internal/dom-props"

/**
 * Attributes for an overlay's content panel: `id`, `data-*`, `aria-*`,
 * `title`, `lang` and handlers, the same closed list as every component
 * (`ClosedDomProps`). Spread before the overlay's own props, so what the
 * overlay needs to work (its `data-slot`, its handlers, its classes) wins.
 */
export type OverlayContentProps = Omit<
  ClosedDomProps<React.ComponentPropsWithoutRef<"div">>,
  "children" | "dir"
> & { [key: `data-${string}`]: string | undefined }
