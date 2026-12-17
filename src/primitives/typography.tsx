"use client"

import { type VariantProps, cva } from "class-variance-authority"
import type * as React from "react"

import { cn } from "@/lib/utils"
import type { ClosedDomProps } from "./_internal/dom-props"
import { useLibraryLabels } from "./_internal/library-labels"
import { omitStyleProps } from "./_internal/strip-style-props"
import { TruncatedText } from "./_internal/truncated-text"
import { TYPE_SCALE } from "./_internal/type-scale"
import { SkeletonText, defaultSkeletonLabels } from "./skeleton"

const typographyVariants = cva("", {
  variants: {
    variant: TYPE_SCALE,
  },
  defaultVariants: {
    variant: "body",
  },
})

const defaultElementByVariant = {
  heading: "h1",
  title: "h2",
  subtitle: "h3",
  section: "h3",
  lead: "p",
  body: "p",
  caption: "span",
} as const

const HEADINGS: ReadonlySet<unknown> = new Set(["h1", "h2", "h3", "h4", "h5", "h6"])

export type TypographyVariant = NonNullable<VariantProps<typeof typographyVariants>["variant"]>

export type TypographyAs =
  | "div"
  | "span"
  | "p"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "label"
  | "small"
  | "blockquote"

export type TypographyTone = "inherit" | "muted" | "destructive"
export type TypographyAlign = "start" | "center" | "end"
export type TypographyWeight = "normal" | "medium" | "semibold"

const toneClass: Record<TypographyTone, string> = {
  inherit: "text-inherit",
  muted: "text-muted-foreground",
  destructive: "text-destructive-text",
}

const alignClass: Record<TypographyAlign, string> = {
  start: "text-start",
  center: "text-center",
  end: "text-end",
}

const weightClass: Record<TypographyWeight, string> = {
  normal: "font-normal",
  medium: "font-medium",
  semibold: "font-semibold",
}

export interface TypographyProps extends ClosedDomProps<React.HTMLAttributes<HTMLElement>> {
  /** @default "body" */
  variant?: TypographyVariant
  /** Override the rendered element. Defaults to a semantic tag per variant. */
  as?: TypographyAs
  /**
   * With `as="label"`: the `id` of the control the text names. Ignored on
   * any other element.
   */
  htmlFor?: string
  /**
   * Colour of the text. Omit to keep the variant's natural tone (every variant
   * inherits the surrounding colour except `caption`, which is muted). Pass
   * `"inherit"` to explicitly inherit surrounding colour even on `caption`.
   */
  tone?: TypographyTone
  /** Horizontal alignment. @default the element's own */
  align?: TypographyAlign
  /** Override the font weight within the system scale (`400`, `500`, `600`). */
  weight?: TypographyWeight
  /** Align digits vertically (`tabular-nums`), for KPIs, prices and counts. */
  tabular?: boolean
  /**
   * Geist Mono, for what is read character by character: an ID, a contract
   * number, a hash, a code.
   */
  mono?: boolean
  /**
   * Single-line ellipsis truncation (`min-w-0 truncate`). Cut text shows the
   * whole of it in the library's tooltip on hover, as `Button truncate` does.
   */
  truncate?: boolean
  /**
   * The text is still loading: the words in `children` (the real ones, or
   * some of about their length) turn into a bar of skeleton, line by line,
   * with the font and size of the variant. The bar is hidden from screen
   * readers; a heading (`h1`–`h6`) is named "Carregando…" meanwhile, the
   * text of `labels.skeleton.loading` in the `UIProvider`.
   */
  loading?: boolean
  ref?: React.Ref<HTMLElement>
}

function Typography({
  variant,
  as,
  tone,
  align,
  weight,
  tabular = false,
  mono = false,
  truncate = false,
  loading = false,
  htmlFor,
  ref,
  ...rawProps
}: TypographyProps) {
  const props = omitStyleProps(rawProps)
  const loadingLabel = useLibraryLabels("skeleton")?.loading ?? defaultSkeletonLabels.loading
  const resolvedVariant: TypographyVariant = variant ?? "body"
  const Element = (as ?? defaultElementByVariant[resolvedVariant]) as React.ElementType
  // `text-overflow`/`text-align` do nothing on an inline element. Caption and
  // other inline tags become inline-block when truncation or alignment needs a
  // box; block elements already have one.
  const inlineElement = Element === "span" || Element === "small" || Element === "label"
  const className = cn(
    typographyVariants({ variant }),
    tone && toneClass[tone],
    align && alignClass[align],
    weight && weightClass[weight],
    tabular && "tabular-nums",
    mono && "font-mono",
    (truncate || (align && inlineElement)) && "inline-block max-w-full",
    truncate && "min-w-0 truncate",
    align && inlineElement && "w-full",
  )
  const elementProps = {
    ...props,
    htmlFor: Element === "label" ? htmlFor : undefined,
    "data-slot": "typography",
    "data-tone": tone,
    "data-align": align,
  }
  if (loading) {
    const { children, ...rest } = elementProps as typeof elementProps & {
      children?: React.ReactNode
      "aria-label"?: string
    }
    // The bar is hidden: a heading still needs a name in the list of
    // headings. It goes in aria-label, not in a text node, which a
    // SkeletonGroup around it would read with its own "Carregando…". A
    // paragraph says nothing, or a group of them would say it once per line.
    const name = rest["aria-label"] ?? (HEADINGS.has(Element) ? loadingLabel : undefined)
    return (
      <Element ref={ref} {...rest} aria-label={name} aria-busy="true" className={className}>
        <SkeletonText>{children ?? "Carregando o texto"}</SkeletonText>
      </Element>
    )
  }
  // Cut text shows the whole of it in the library's tooltip on hover.
  if (truncate) {
    return <TruncatedText {...elementProps} as={Element} ref={ref} className={className} />
  }
  return <Element ref={ref} {...elementProps} className={className} />
}

Typography.displayName = "Typography"

export { Typography }
