import { type VariantProps, cva } from "class-variance-authority"
import type * as React from "react"

import { cn } from "@/lib/utils"

// No colour of its own: the text takes the colour around it, so it reads on a
// filled surface (primary, status, a selected row) as on the page, where the
// body is `foreground`. Only the caption is muted.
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

export type TypographyTone = "default" | "muted" | "destructive"
export type TypographyAlign = "start" | "center" | "end"

const toneClass: Record<TypographyTone, string> = {
  default: "text-inherit",
  muted: "text-muted-foreground",
  destructive: "text-destructive-text",
}

const alignClass: Record<TypographyAlign, string> = {
  start: "text-start",
  center: "text-center",
  end: "text-end",
}

export interface TypographyProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "className">,
    VariantProps<typeof typographyVariants> {
  /** Override the rendered element. Defaults to a semantic tag per variant. */
  as?: TypographyAs
  /**
   * Colour of the text. `muted` is the secondary colour; `destructive` is the
   * error colour. Omit it and the text keeps the colour around it (the
   * caption variant is already muted).
   */
  tone?: TypographyTone
  /** Horizontal alignment. @default the element's own */
  align?: TypographyAlign
  ref?: React.Ref<HTMLElement>
}

function Typography({ variant, as, tone, align, ref, ...props }: TypographyProps) {
  const resolvedVariant: TypographyVariant = variant ?? "body"
  const Element = (as ?? defaultElementByVariant[resolvedVariant]) as React.ElementType
  return (
    <Element
      ref={ref}
      data-slot="typography"
      data-tone={tone}
      data-align={align}
      className={cn(
        typographyVariants({ variant }),
        tone && toneClass[tone],
        align && alignClass[align],
      )}
      {...props}
    />
  )
}

Typography.displayName = "Typography"

export { Typography, typographyVariants }
