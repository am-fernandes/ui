"use client"

import * as React from "react"

/**
 * `true` inside the button that wraps a clickable row's first cell: content
 * there must not add focusable elements of its own (a button cannot hold one).
 * Apart from `column-meta.ts`, which a Server Component may reach.
 */
export const InsideRowActionContext = React.createContext(false)
