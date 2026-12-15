"use client"

import { ChevronRightIcon } from "lucide-react"
import * as React from "react"

import { renderLinkElement, useRenderLink } from "@/lib/_internal/link-context"
import type { RenderLinkProps } from "@/lib/render-link"
import { cn } from "@/lib/utils"
import type { ClosedDomProps } from "../primitives/_internal/dom-props"
import { isBlockedLink, isSafeLink } from "../primitives/_internal/safe-link"
import type { Density } from "../primitives/_internal/scale"
import { omitStyleProps } from "../primitives/_internal/strip-style-props"

export interface ListItemData {
  /** A stable id (the record's id). */
  id: string
  /** The main line: "Unidade 101", "Ana Souza". */
  title: string
  /** A second line under the title, in the muted colour. */
  description?: string
  /**
   * At the right edge: a value (`formatBRL`), a date, a `Badge`. Numbers line
   * up from row to row.
   */
  meta?: React.ReactNode
  /** Makes the whole row a link (a path goes through the router of `UIProvider`). */
  href?: string
  /** Makes the whole row a button (opens a `Sheet`, selects the record). */
  onSelect?: () => void
}

export interface ListProps extends ClosedDomProps<React.HTMLAttributes<HTMLUListElement>> {
  /**
   * The rows, top to bottom. Without items the list draws nothing: put an
   * `EmptyState` in its place.
   */
  items: ListItemData[]
  /** Names the list ("Contratos"), when no heading right above it does. */
  "aria-label"?: string
  "aria-labelledby"?: string
  /** `compact` for a long or dense list: rows of about 40px. @default "default" */
  density?: Density
  /** The `<ul>`; `null` without items. */
  ref?: React.Ref<HTMLUListElement>
}

// A row of its own: title (and description) at the left, meta at the right.
// Inside a `Card padding="none"` the list loses its own box and lines up with
// the card's title (24px).
const rowClass = (compact: boolean) =>
  cn(
    "flex min-w-0 items-center gap-3 px-4 text-left",
    compact ? "py-2" : "py-3",
    "[[data-slot=card-content][data-padding=none]>[data-slot=list]_&]:px-6",
  )

/**
 * Records one under the other, with a line between them: the contracts of a
 * client, a short history, recent items. A row can be a link (`href`) or a
 * button (`onSelect`), with the chevron and the focus of the system. In place
 * of a hand-written `<ul>` with `divide-y` and a clickable `<button>` of your
 * own. For columns to compare, `Table` or `DataTable`.
 */
function List({ items, density = "default", ref, ...rawProps }: ListProps) {
  const props = omitStyleProps(rawProps)
  const renderLink = useRenderLink()
  const compact = density === "compact"

  const hrefIsSafe = (item: ListItemData) => isSafeLink(item.href)
  const blocked = items.filter((item) => isBlockedLink(item.href))
  const blockedKey = blocked.map((item) => item.href).join(" ")
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production" || blockedKey === "") return
    console.warn(
      `[List] href "${blockedKey}" was blocked because its protocol is not on the allowlist. Rendering the row without a link.`,
    )
  }, [blockedKey])

  // An empty <ul> would still draw its border, a stray line on the page.
  if (items.length === 0) return null

  return (
    <ul
      ref={ref}
      {...props}
      data-slot="list"
      data-density={density}
      className={cn(
        "min-w-0 divide-y divide-border overflow-hidden rounded-container border border-border-strong bg-card text-card-foreground",
        "[[data-slot=card-content][data-padding=none]>&]:rounded-none [[data-slot=card-content][data-padding=none]>&]:border-0 [[data-slot=card-content][data-padding=none]>&]:bg-transparent",
      )}
    >
      {items.map((item) => {
        const safeHref = hrefIsSafe(item) ? item.href : undefined
        const interactive = safeHref != null || item.onSelect != null
        const content = (
          <>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span data-slot="list-item-title" className="truncate text-sm text-foreground">
                {item.title}
              </span>
              {item.description != null ? (
                <span data-slot="list-item-description" className="text-sm text-muted-foreground">
                  {item.description}
                </span>
              ) : null}
            </span>
            {item.meta != null ? (
              <span data-slot="list-item-meta" className="shrink-0 text-sm tabular-nums">
                {item.meta}
              </span>
            ) : null}
            {interactive ? (
              <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
            ) : null}
          </>
        )
        const interactiveClass = cn(
          rowClass(compact),
          "w-full cursor-pointer state-layer focus-visible:focus-outline-inset",
        )
        return (
          <li key={item.id} data-slot="list-item">
            {safeHref != null ? (
              renderLinkElement(renderLink, {
                href: safeHref,
                "data-slot": "list-item-link",
                className: interactiveClass,
                children: content,
              } as RenderLinkProps)
            ) : item.onSelect != null ? (
              <button
                type="button"
                data-slot="list-item-button"
                className={interactiveClass}
                onClick={item.onSelect}
              >
                {content}
              </button>
            ) : (
              <div data-slot="list-item-row" className={rowClass(compact)}>
                {content}
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

List.displayName = "List"

export { List }
