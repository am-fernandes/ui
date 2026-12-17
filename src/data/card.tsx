"use client"

import type * as React from "react"

import { cn } from "@/lib/utils"
import {
  type ActionSpec,
  Actions,
  type PrimaryActionSpec,
  useBothWarning,
} from "../primitives/_internal/actions"
import type { ClosedDomProps } from "../primitives/_internal/dom-props"
import type { HeadingLevel } from "../primitives/_internal/scale"
import { omitStyleProps } from "../primitives/_internal/strip-style-props"
import { TYPE_SCALE } from "../primitives/_internal/type-scale"
import { Skeleton, SkeletonGroup } from "../primitives/skeleton"
import { readCardSkeleton } from "./_internal/card-skeleton"

export interface CardProps
  extends Omit<ClosedDomProps<React.HTMLAttributes<HTMLDivElement>>, "title"> {
  title?: React.ReactNode
  description?: React.ReactNode
  headerAction?: React.ReactNode
  footer?: React.ReactNode
  /**
   * The card's main action, as data ("Ver todos", "Responder"): the filled
   * button at the right of the footer, with a spinner while its Promise
   * runs. Prefer this to `footer`.
   */
  primaryAction?: PrimaryActionSpec
  /** A second action, outlined, before the main one. */
  secondaryAction?: ActionSpec
  /**
   * Space around the content. `"compact"` for dense dashboards; `"none"`
   * when the content brings its own edges (a DataTable, a list, a chart that
   * should touch the border). Header, footer and the `loading` skeleton
   * keep their padding.
   * @default "default"
   */
  padding?: "default" | "compact" | "none"
  /** Level of the title's heading, to fit the page outline. @default 3 */
  headingLevel?: HeadingLevel
  /**
   * The content is still loading: lines of skeleton take its place, and
   * screen readers hear "Carregando…" once. Title and actions stay.
   */
  loading?: boolean
  ref?: React.Ref<HTMLDivElement>
}

const contentPadding = {
  default: { alone: "p-6", afterHeader: "p-6 pt-4" },
  compact: { alone: "p-4", afterHeader: "p-4 pt-3" },
  none: { alone: "", afterHeader: "" },
} as const

// The skeleton has no edges of its own: with `padding="none"` it keeps the
// default room, lined up with the title (the header already leaves 16px
// below it).
const loadingWithoutPadding = { alone: "p-6", afterHeader: "px-6 pb-6" } as const

function Card({
  title,
  description,
  headerAction,
  footer,
  primaryAction,
  secondaryAction,
  padding = "default",
  headingLevel = 3,
  loading = false,
  children,
  ref,
  ...props
}: CardProps) {
  const hasHeader = title != null || description != null || headerAction != null
  const hasActions = primaryAction != null || secondaryAction != null
  useBothWarning("Card", "footer", hasActions && footer != null)
  const footerContent = hasActions ? (
    <Actions primary={primaryAction} secondary={secondaryAction} align="end" />
  ) : (
    footer
  )
  const Heading = `h${headingLevel}` as const
  const compact = padding === "compact"
  return (
    <div
      ref={ref}
      data-slot="card"
      {...omitStyleProps(props)}
      aria-busy={loading || undefined}
      className="rounded-container border border-border-strong bg-card text-card-foreground"
    >
      {hasHeader ? (
        <div
          data-slot="card-header"
          className={cn(
            "flex items-start justify-between gap-4",
            compact ? "p-4 pb-1" : "p-6 pb-2",
            padding === "none" && "pb-4",
          )}
        >
          <div className="flex flex-col gap-1.5">
            {title ? (
              <Heading data-slot="card-title" className={TYPE_SCALE.section}>
                {title}
              </Heading>
            ) : null}
            {description ? (
              <p data-slot="card-description" className="text-sm text-muted-foreground">
                {description}
              </p>
            ) : null}
          </div>
          {headerAction ? (
            <div data-slot="card-header-action" className="shrink-0">
              {headerAction}
            </div>
          ) : null}
        </div>
      ) : null}
      <div
        data-slot="card-content"
        data-padding={padding}
        className={cn(
          (loading && padding === "none" ? loadingWithoutPadding : contentPadding[padding])[
            hasHeader ? "afterHeader" : "alone"
          ],
        )}
      >
        {loading ? (
          <SkeletonGroup>
            {readCardSkeleton(props) ?? <Skeleton variant="text" lines={3} />}
          </SkeletonGroup>
        ) : (
          children
        )}
      </div>
      {footerContent ? (
        <div
          data-slot="card-footer"
          className={cn(
            "flex items-center justify-end gap-2",
            compact ? "p-4 pt-0" : "p-6 pt-0",
            padding === "none" && "pt-4",
          )}
        >
          {footerContent}
        </div>
      ) : null}
    </div>
  )
}

Card.displayName = "Card"

export { Card }
