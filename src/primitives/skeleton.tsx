"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import type { ClosedDomProps } from "./_internal/dom-props"
import { omitStyleProps } from "./_internal/strip-style-props"

/**
 * Closed size scale: the steps used for skeleton blocks (including all three
 * control heights: `8` = 32px, `10` = 40px, `11` = 44px), plus `full`.
 */
export const skeletonSizes = [
  "3",
  "4",
  "5",
  "6",
  "8",
  "9",
  "10",
  "11",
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

export type SkeletonShape = "rect" | "circle"

const skeletonHeight: Record<SkeletonSize, string> = {
  "3": "h-3",
  "4": "h-4",
  "5": "h-5",
  "6": "h-6",
  "8": "h-8",
  "9": "h-9",
  "10": "h-10",
  "11": "h-11",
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
  "11": "w-11",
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

export interface SkeletonProps extends ClosedDomProps<React.HTMLAttributes<HTMLDivElement>> {
  /** Width on the closed scale. `full` fills the parent. */
  width?: SkeletonSize
  /** Height on the closed scale. `full` fills the parent. */
  height?: SkeletonSize
  /**
   * Shape of the block: `"rect"` (`rounded-inner`) or `"circle"` (`rounded-full`,
   * for avatar placeholders).
   * @default "rect"
   */
  shape?: SkeletonShape
  ref?: React.Ref<HTMLDivElement>
}

const skeletonBaseClass = cn(
  "animate-pulse bg-primary/10 motion-reduce:animate-none",
  // Forced colours drop the fill: the block keeps its shape in grey.
  "forced-colors:bg-[GrayText]",
)

/**
 * A pulsing block in the shape of content that is still loading. It is only
 * a picture (`aria-hidden`): a table of skeletons is not sixteen things to
 * read. Put the blocks of one loading area in a `SkeletonGroup`, which tells
 * screen readers, once, that it is loading.
 */
function Skeleton({ width, height, shape = "rect", ref, ...rawProps }: SkeletonProps) {
  const props = omitStyleProps(rawProps)
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-slot="skeleton"
      data-width={width}
      data-height={height}
      data-shape={shape}
      {...props}
      className={cn(
        skeletonBaseClass,
        shape === "circle" ? "shrink-0 rounded-full" : "rounded-inner",
        height && skeletonHeight[height],
        width && skeletonWidth[width],
      )}
    />
  )
}

Skeleton.displayName = "Skeleton"

export interface SkeletonTextProps extends ClosedDomProps<React.HTMLAttributes<HTMLSpanElement>> {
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
function SkeletonText({ children, ref, ...rawProps }: SkeletonTextProps) {
  const props = omitStyleProps(rawProps)
  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-slot="skeleton-text"
      {...props}
      className={cn(skeletonBaseClass, "rounded-inner box-decoration-clone")}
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

export interface SkeletonGroupProps extends ClosedDomProps<React.HTMLAttributes<HTMLDivElement>> {
  /** Text for screen readers. Defaults in `defaultSkeletonLabels`. */
  labels?: Partial<SkeletonLabels>
  ref?: React.Ref<HTMLDivElement>
}

/**
 * The one status of a loading area (`role="status"`): its `Skeleton` blocks
 * are hidden, and it says "Carregando…" in their place. Lay the blocks out
 * inside it as the content will be.
 */
function SkeletonGroup({ labels, children, ref, ...rawProps }: SkeletonGroupProps) {
  const props = omitStyleProps(rawProps)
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
