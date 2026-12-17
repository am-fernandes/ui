"use client"

import type * as React from "react"

import { libraryClass } from "../overlays/_internal/library-class"
import type { ClosedDomProps } from "../primitives/_internal/dom-props"
import type { HeadingLevel } from "../primitives/_internal/scale"
import { omitStyleProps } from "../primitives/_internal/strip-style-props"
import { TYPE_SCALE } from "../primitives/_internal/type-scale"
import { SkeletonText } from "../primitives/skeleton"
import { cardSkeleton } from "./_internal/card-skeleton"
import { Card } from "./card"
import { Sparkline } from "./sparkline"

export interface KpiCardTrend {
  /** The values over time, oldest first; the last one is the current value. */
  data: number[]
  /**
   * The trend in words, the only thing a screen reader gets from the line:
   * "Vendas nos últimos 6 meses, de R$ 80 mil para R$ 120 mil".
   */
  label: string
}

export interface KpiCardProps
  extends Omit<ClosedDomProps<React.HTMLAttributes<HTMLDivElement>>, "title" | "children"> {
  /** What is measured: "Vendas do mês", the card's heading. */
  label: string
  /** The number, already formatted: `formatBRL`; a percentage as `toBRLMoney(n)` + `" %"`. */
  value: string
  /** A line under the number: the period, the comparison ("+12% sobre março"). */
  description?: string
  /** A small line of the history at the right of the number. */
  trend?: KpiCardTrend
  /** The heading level of `label`; match it to the page (2 right under the `h1`). @default 3 */
  headingLevel?: HeadingLevel
  /**
   * Shows the shape of the card while the number loads: the number's line
   * and, with `description`, the note's. Pass `description` while loading
   * too, so the card keeps its height when the number comes in.
   */
  loading?: boolean
  ref?: React.Ref<HTMLDivElement>
}

/**
 * One indicator of a dashboard: what it measures, the number in the title
 * size, an optional line of history and a note. Put several in a
 * `Grid columns={4}`. In place of a `Card` with a hand-made row of a
 * `Typography` and a `Sparkline`.
 */
function KpiCard({
  label,
  value,
  description,
  trend,
  headingLevel = 3,
  loading = false,
  ref,
  ...rawProps
}: KpiCardProps) {
  const props = omitStyleProps(rawProps)
  // The loaded body's own lines, in the same elements and sizes, so the card
  // does not change height when the number comes in. The value is a fixed
  // stand-in: an empty `value` would collapse the line. The trend needs no
  // block: the sparkline (28px) is shorter than the number's line (32px).
  const skeleton = (
    <div className="flex min-w-0 flex-col gap-1">
      <p className={`${TYPE_SCALE.title} min-w-0`}>
        <SkeletonText>R$ 000.000,00</SkeletonText>
      </p>
      {description != null ? (
        <p className="text-sm">
          <SkeletonText>{description}</SkeletonText>
        </p>
      ) : null}
    </div>
  )
  return (
    <Card
      ref={ref}
      {...props}
      {...{ [cardSkeleton]: skeleton }}
      data-kpi-card=""
      title={label}
      headingLevel={headingLevel}
      padding="compact"
      loading={loading}
    >
      <div data-slot="kpi-card-body" className="flex min-w-0 flex-col gap-1">
        <div className="flex min-w-0 items-end justify-between gap-x-3">
          <p data-slot="kpi-card-value" className={`${TYPE_SCALE.title} min-w-0 tabular-nums`}>
            {value}
          </p>
          {trend ? (
            <div data-slot="kpi-card-trend" className="flex min-w-0 flex-1 justify-end">
              {/* A long value takes the room: the line scales down beside it. */}
              <Sparkline
                data={trend.data}
                label={trend.label}
                {...{ [libraryClass]: "h-auto min-w-0 max-w-full shrink" }}
              />
            </div>
          ) : null}
        </div>
        {description != null ? (
          <p data-slot="kpi-card-description" className="text-sm text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
    </Card>
  )
}

KpiCard.displayName = "KpiCard"

export { KpiCard }
