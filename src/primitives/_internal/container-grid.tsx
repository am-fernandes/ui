import type * as React from "react"

import { cn } from "@/lib/utils"

/** Fields and facts use two columns from 512px and three from 768px. */
export const contentColumnsClass = {
  1: "",
  2: "@lg:grid-cols-2",
  3: "@lg:grid-cols-2 @3xl:grid-cols-3",
}

interface ContainerGridProps {
  as?: "div" | "section"
  containerProps: React.HTMLAttributes<HTMLDivElement> & {
    ref?: React.Ref<HTMLDivElement>
    "data-slot": string
    "data-columns": number
    "data-gap"?: string
  }
  containerClassName?: string
  gridAs?: "div" | "dl"
  gridSlot?: string
  gridClasses: readonly string[]
  children: React.ReactNode
}

/** The outer box sets the width queried by the inner grid's column classes. */
export function ContainerGrid({
  as: Container = "div",
  containerProps,
  containerClassName = "min-w-0",
  gridAs: Grid = "div",
  gridSlot,
  gridClasses,
  children,
}: ContainerGridProps) {
  return (
    <Container {...containerProps} className={cn("@container", containerClassName)}>
      <Grid data-slot={gridSlot} className={cn("grid min-w-0 grid-cols-1", ...gridClasses)}>
        {children}
      </Grid>
    </Container>
  )
}
