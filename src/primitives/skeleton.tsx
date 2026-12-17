"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import type { ClosedDomProps } from "./_internal/dom-props"
import { useLibraryLabels } from "./_internal/library-labels"
import { skeletonFill } from "./_internal/skeleton-fill"
import type { SkeletonSize } from "./_internal/skeleton-sizes"
import { omitStyleProps } from "./_internal/strip-style-props"

export type { SkeletonSize }

export type SkeletonShape = "rect" | "circle"

/**
 * What the block stands for, sized by the library: the line of a text, a
 * title, an avatar, a field, a button, or a block of content.
 */
export type SkeletonVariant = "text" | "title" | "avatar" | "control" | "button" | "block"

const variantClass: Record<SkeletonVariant, string> = {
  text: "h-4 w-full",
  title: "h-6 w-1/2",
  avatar: "size-10",
  control: "h-control-md w-full",
  button: "h-control-md w-24",
  block: "h-40 w-full",
}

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
  /**
   * What it stands for, sized by the library: `text` (a line of body text;
   * `lines` for a paragraph), `title`, `avatar` (40px circle), `control` (a
   * field, 40px tall), `button`, `block` (a chart, an image, 160px tall).
   * Prefer it to `width`/`height`, which override it.
   */
  variant?: SkeletonVariant
  /**
   * With `variant="text"`, how many lines: the last one shorter, as a
   * paragraph ends. `height` and `shape` apply to each line, `width` to the
   * whole paragraph. Give the lines a fixed `height` (`3`…`96`): `full` and
   * the fractions have no height to fill here, and the lines collapse.
   * @default 1
   */
  lines?: number
  /** Width on the closed scale. `full` fills the parent. */
  width?: SkeletonSize
  /** Height on the closed scale. `full` fills the parent. */
  height?: SkeletonSize
  /**
   * Shape of the block: `"rect"` (`rounded-inner`) or `"circle"` (`rounded-full`,
   * for avatar placeholders).
   * @default "rect" ("circle" with `variant="avatar"`)
   */
  shape?: SkeletonShape
  ref?: React.Ref<HTMLDivElement>
}

const skeletonBaseClass = skeletonFill

/**
 * A pulsing block in the shape of content that is still loading. It is only
 * a picture (`aria-hidden`): a table of skeletons is not sixteen things to
 * read. Put the blocks of one loading area in a `SkeletonGroup`, which tells
 * screen readers, once, that it is loading.
 */
function Skeleton({ variant, lines = 1, width, height, shape, ref, ...rawProps }: SkeletonProps) {
  const props = omitStyleProps(rawProps)
  const resolvedShape = shape ?? (variant === "avatar" ? "circle" : "rect")
  if (variant === "text" && lines > 1) {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-slot="skeleton"
        data-variant="text"
        data-lines={lines}
        {...props}
        className={cn("flex flex-col gap-2", width ? skeletonWidth[width] : "w-full")}
      >
        {Array.from({ length: lines }, (_, index) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: lines of a placeholder, never reordered.
            key={index}
            data-slot="skeleton-line"
            className={cn(
              skeletonBaseClass,
              height ? skeletonHeight[height] : "h-4",
              resolvedShape === "circle" ? "rounded-full" : "rounded-inner",
              index === lines - 1 ? "w-2/3" : "w-full",
            )}
          />
        ))}
      </div>
    )
  }
  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-slot="skeleton"
      data-variant={variant}
      data-width={width}
      data-height={height}
      data-shape={resolvedShape}
      {...props}
      className={cn(
        skeletonBaseClass,
        resolvedShape === "circle" ? "shrink-0 rounded-full" : "rounded-inner",
        variant && variantClass[variant],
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
  /**
   * Read once when the group appears. Also the name of a `Typography`
   * heading in `loading`.
   */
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
  const app = useLibraryLabels("skeleton")
  const message = labels?.loading ?? app?.loading ?? defaultSkeletonLabels.loading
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
