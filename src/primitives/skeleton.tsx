"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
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
function Skeleton({ className, ref, ...props }: SkeletonProps) {
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-slot="skeleton"
      {...props}
      className={cn(skeletonClass, className)}
    />
  )
}

Skeleton.displayName = "Skeleton"

export interface SkeletonTextProps extends React.HTMLAttributes<HTMLSpanElement> {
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
function SkeletonText({ className, children, ref, ...props }: SkeletonTextProps) {
  return (
    <span
      ref={ref}
      aria-hidden="true"
      data-slot="skeleton-text"
      {...props}
      className={cn(skeletonClass, "box-decoration-clone", className)}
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

export interface SkeletonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Text for screen readers. Defaults in `defaultSkeletonLabels`. */
  labels?: Partial<SkeletonLabels>
  ref?: React.Ref<HTMLDivElement>
}

/**
 * The one status of a loading area (`role="status"`): its `Skeleton` blocks
 * are hidden, and it says "Carregando…" in their place. Lay the blocks out
 * inside it as the content will be.
 */
function SkeletonGroup({ labels, className, children, ref, ...props }: SkeletonGroupProps) {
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
    <div ref={ref} role="status" data-slot="skeleton-group" className={className} {...props}>
      <span className="sr-only">{spoken}</span>
      {children}
    </div>
  )
}

SkeletonGroup.displayName = "SkeletonGroup"

export { Skeleton, SkeletonGroup, SkeletonText }
