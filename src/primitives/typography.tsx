import { type VariantProps, cva } from "class-variance-authority"
import type * as React from "react"

import { cn } from "@/lib/utils"
import type { ClosedDomProps } from "./_internal/dom-props"
import { omitStyleProps } from "./_internal/strip-style-props"

// No colour of its own: the text takes the colour around it, so it reads on a
// filled surface (primary, status, a selected row) as on the page, where the
// body is `foreground`. Only the caption is muted by default.
const typographyVariants = cva("", {
  variants: {
    variant: {
      heading: "text-3xl font-semibold tracking-tight",
      title: "text-2xl font-semibold tracking-tight",
      subtitle: "text-xl font-medium",
      lead: "text-base leading-7",
      body: "text-sm leading-6",
      caption: "text-xs text-muted-foreground",
    },
  },
  defaultVariants: {
    variant: "body",
  },
})

const defaultElementByVariant = {
  heading: "h1",
  title: "h2",
  subtitle: "h3",
  lead: "p",
  body: "p",
  caption: "span",
} as const

type TypographyVariant = NonNullable<VariantProps<typeof typographyVariants>["variant"]>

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

export interface TypographyProps
  extends ClosedDomProps<React.HTMLAttributes<HTMLElement>>,
    VariantProps<typeof typographyVariants> {
  /** Override the rendered element. Defaults to a semantic tag per variant. */
  as?: TypographyAs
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
  /** Single-line ellipsis truncation (`min-w-0 truncate`). */
  truncate?: boolean
  ref?: React.Ref<HTMLElement>
}

function Typography({
  variant,
  as,
  tone,
  align,
  weight,
  tabular = false,
  truncate = false,
  ref,
  ...rawProps
}: TypographyProps) {
  const props = omitStyleProps(rawProps)
  const resolvedVariant: TypographyVariant = variant ?? "body"
  const Element = (as ?? defaultElementByVariant[resolvedVariant]) as React.ElementType
  // `text-overflow`/`text-align` do nothing on an inline element. Caption and
  // other inline tags become inline-block when truncation or alignment needs a
  // box; block elements already have one.
  const inlineElement = Element === "span" || Element === "small" || Element === "label"
  return (
    <Element
      ref={ref}
      data-slot="typography"
      data-tone={tone}
      data-align={align}
      {...props}
      className={cn(
        typographyVariants({ variant }),
        tone && toneClass[tone],
        align && alignClass[align],
        weight && weightClass[weight],
        tabular && "tabular-nums",
        (truncate || (align && inlineElement)) && "inline-block max-w-full",
        truncate && "min-w-0 truncate",
        align && inlineElement && "w-full",
      )}
    />
  )
}

Typography.displayName = "Typography"

export { Typography }
