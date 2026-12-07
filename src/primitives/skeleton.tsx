"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Closed size scale: the steps already used for these blocks, plus `full`.
 * A value is the Tailwind spacing step (`4` is 16px, `full` fills the parent).
 */
export const skeletonSizes = [
  "3",
  "4",
  "5",
  "6",
  "8",
  "9",
  "10",
  "12",
  "14",
  "16",
  "20",
  "24",
  "28",
  "32",
  "40",
  "48",
  "64",
  "96",
  "1/2",
  "2/3",
  "3/4",
  "full",
] as const

export type SkeletonSize = (typeof skeletonSizes)[number]

const skeletonHeight: Record<SkeletonSize, string> = {
  "3": "h-3",
  "4": "h-4",
  "5": "h-5",
  "6": "h-6",
  "8": "h-8",
  "9": "h-9",
  "10": "h-10",
  "12": "h-12",
  "14": "h-14",
  "16": "h-16",
  "20": "h-20",
  "24": "h-24",
  "28": "h-28",
  "32": "h-32",
  "40": "h-40",
  "48": "h-48",
  "64": "h-64",
  "96": "h-96",
  "1/2": "h-1/2",
  "2/3": "h-2/3",
  "3/4": "h-3/4",
  full: "h-full",
}

const skeletonWidth: Record<SkeletonSize, string> = {
  "3": "w-3",
  "4": "w-4",
  "5": "w-5",
  "6": "w-6",
  "8": "w-8",
  "9": "w-9",
  "10": "w-10",
  "12": "w-12",
  "14": "w-14",
  "16": "w-16",
  "20": "w-20",
  "24": "w-24",
  "28": "w-28",
  "32": "w-32",
  "40": "w-40",
  "48": "w-48",
  "64": "w-64",
  "96": "w-96",
  "1/2": "w-1/2",
  "2/3": "w-2/3",
  "3/4": "w-3/4",
  full: "w-full",
}

export interface SkeletonProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "className"> {
  /** Width on the closed scale. `full` fills the parent. */
  width?: SkeletonSize
  /** Height on the closed scale. `full` fills the parent. */
  height?: SkeletonSize
  ref?: React.Ref<HTMLDivElement>
}

const skeletonClass = cn(
  "animate-pulse rounded-inner bg-primary/10",
  // Forced colours drop the fill: the block keeps its shape in grey.
  "forced-colors:bg-[GrayText]",
)

/**
 * A pulsing block in the shape of content that is still loading. It is only
 * a picture (`aria-hidden`): a table of skeletons is not sixteen things to
 * read. Put the blocks of one loading area in a `SkeletonGroup`, which tells
 * screen readers, once, that it is loading.
 */
function Skeleton({ width, height, ref, ...props }: SkeletonProps) {
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-slot="skeleton"
      data-width={width}
      data-height={height}
      {...props}
      className={cn(skeletonClass, height && skeletonHeight[height], width && skeletonWidth[width])}
    />
  )
}

Skeleton.displayName = "Skeleton"

export interface SkeletonTextProps
  extends Omit<React.HTMLAttributes<HTMLSpanElement>, "className"> {
  /** The text that will be there (a fixed label) or one of about its length. */
  children: React.ReactNode
  ref?: React.Ref<HTMLSpanElement>
}

/**
 * Text still loading, in the shape of the text: the words, unseen, on the
 * skeleton's fill, line by line. The bar has the width of the real text and
 * breaks where it would, with no width written by hand. Unlike `Skeleton`
 * (a `<div>`), it goes inside a `<p>`, a heading, a label or a button. Put
 * it in the element the text will be in (the same `Typography` variant), so
 * it has the same font and size.
 */
function SkeletonText({ children, ref, ...props }: SkeletonTextProps) {
  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-slot="skeleton-text"
      {...props}
      className={cn(skeletonClass, "box-decoration-clone")}
    >
      {/* Hidden, not transparent: a contrast check does not read transparent
          text as 1:1, forced colours do not paint it back, and it cannot be
          selected. The fill of the span around it still covers its lines. */}
      <span className="invisible">{children}</span>
    </span>
  )
}

SkeletonText.displayName = "SkeletonText"

export interface SkeletonLabels {
  /** Read once when the group appears. */
  loading: string
}

export const defaultSkeletonLabels: SkeletonLabels = {
  loading: "Carregando…",
}

export interface SkeletonGroupProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "className"> {
  /** Text for screen readers. Defaults in `defaultSkeletonLabels`. */
  labels?: Partial<SkeletonLabels>
  ref?: React.Ref<HTMLDivElement>
}

/**
 * The one status of a loading area (`role="status"`): its `Skeleton` blocks
 * are hidden, and it says "Carregando…" in their place. Lay the blocks out
 * inside it as the content will be.
 */
function SkeletonGroup({ labels, children, ref, ...props }: SkeletonGroupProps) {
  const message = labels?.loading ?? defaultSkeletonLabels.loading
  // A live region reads changes, not what it had when it appeared: the words
  // go in right after the region is on the page.
  const [spoken, setSpoken] = React.useState("")
  React.useEffect(() => {
    const timer = window.setTimeout(() => setSpoken(message), 100)
    return () => window.clearTimeout(timer)
  }, [message])

  return (
    // biome-ignore lint/a11y/useSemanticElements: <output> is for the result of a calculation; this is a loading status.
    <div ref={ref} role="status" data-slot="skeleton-group" {...props}>
      <span className="sr-only">{spoken}</span>
      {children}
    </div>
  )
}

SkeletonGroup.displayName = "SkeletonGroup"

export { Skeleton, SkeletonGroup, SkeletonText }
