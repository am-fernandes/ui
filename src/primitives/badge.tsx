// A server module (no "use client"): a Server Component passes `icon` as a
// component, a function that could not cross into a client component. Only
// the link of `href`, which reads the router from a context, is a client one.

import type { VariantProps } from "class-variance-authority"
import type * as React from "react"

import { LibraryLink } from "@/lib/_internal/link-context"
import type { RenderLinkProps } from "@/lib/render-link"
import { cn } from "@/lib/utils"
import { badgeVariants } from "./_internal/badge-variants"
import type { ClosedDomProps } from "./_internal/dom-props"
import { isBlockedLink, isSafeLink } from "./_internal/safe-link"
import { skeletonFill } from "./_internal/skeleton-fill"
import { omitStyleProps } from "./_internal/strip-style-props"

export type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>

export type BadgeShape = "default" | "counter"

// `dot`: the status as a coloured dot beside plain text, with no fill. The
// label takes the surrounding text colour, so it also works in a selected row.
const dotBase =
  "gap-2 border-transparent bg-transparent px-0 py-0 text-sm font-normal text-inherit before:size-2 before:shrink-0 before:rounded-full before:content-[''] forced-colors:before:bg-[CanvasText]"

const dotColor: Record<BadgeVariant, string> = {
  default: "before:bg-primary",
  secondary: "before:bg-muted-foreground",
  destructive: "before:bg-destructive",
  info: "before:bg-info",
  success: "before:bg-success",
  warning: "before:bg-warning",
  outline: "before:bg-muted-foreground",
}

// `counter`: a compact circular/pill count, for the badge of an AppShell item or
// a tab (at least 12px text, 20px tall, stays on one line).
const counterBase = "h-5 min-w-5 justify-center rounded-full px-1 py-0 text-xs tabular-nums"

export interface BadgeProps extends ClosedDomProps<React.HTMLAttributes<HTMLSpanElement>> {
  /** @default "default" */
  variant?: BadgeVariant
  /**
   * Dot + label instead of a filled chip. Use it in dense tables, where a
   * column of filled badges would outweigh the content.
   */
  dot?: boolean
  /**
   * Visual shape of the badge: `"default"` is the standard rounded-inner status
   * chip; `"counter"` is a compact 20px pill for notification counts.
   * @default "default"
   */
  shape?: BadgeShape
  /**
   * Icon before the label, as a component (`icon={CheckCircle2}`, from
   * lucide-react). The badge sizes it (12px) and hides it from screen readers:
   * the label says the status. Not drawn with `dot` or `shape="counter"`.
   */
  icon?: React.ComponentType<{ className?: string }>
  /**
   * Turns the badge into a real link (`<a>`, or the `UIProvider`'s `renderLink`). Unsafe
   * protocols (`javascript:`, `vbscript:`, `file:`…) are dropped and the badge
   * renders as a plain `<span>`.
   */
  href?: string
  /** Link target (only with `href`). `"_blank"` also sets `rel="noopener noreferrer"`. */
  target?: React.HTMLAttributeAnchorTarget
  /** Link `rel` (only with `href`). */
  rel?: string
  /**
   * The status is still loading: a pill of skeleton in the badge's shape
   * takes its place, as wide as `children` (give a likely label, "Pendente").
   */
  loading?: boolean
  ref?: React.Ref<HTMLSpanElement>
}

/**
 * A short status label ("Aprovado", "Pendente", a count). It is a `<span>`, so
 * it can sit in a sentence or a table cell; with `href` it renders as a link.
 */
function Badge({
  variant,
  dot = false,
  shape = "default",
  icon: Icon,
  href,
  target,
  rel,
  loading = false,
  ref,
  children,
  ...rawProps
}: BadgeProps) {
  const props = omitStyleProps(rawProps)
  const hrefIsSafe = isSafeLink(href)
  // In render, as in `Token`: a server module has no effects.
  if (process.env.NODE_ENV !== "production" && isBlockedLink(href)) {
    console.warn(
      `[Badge] href "${href}" was blocked because its protocol is not on the allowlist. Rendering as a plain span.`,
    )
  }

  const classes = cn(
    badgeVariants({ variant }),
    !dot && shape === "counter" && counterBase,
    dot && dotBase,
    dot && dotColor[variant ?? "default"],
    hrefIsSafe && "cursor-pointer state-layer",
  )

  const content =
    Icon && !dot && shape !== "counter" ? (
      <>
        <Icon className="mr-1 size-3 shrink-0" aria-hidden />
        {children}
      </>
    ) : (
      children
    )

  if (loading) {
    return (
      <span
        ref={ref as React.Ref<HTMLSpanElement>}
        {...props}
        aria-hidden="true"
        data-slot="badge"
        data-loading=""
        className={cn(
          dot ? dotBase : badgeVariants({ variant: "outline" }),
          !dot && shape === "counter" && counterBase,
          "border-transparent",
          skeletonFill,
        )}
      >
        <span className="invisible">{children == null ? "Pendente" : content}</span>
      </span>
    )
  }

  if (hrefIsSafe) {
    const linkProps: RenderLinkProps & Record<string, unknown> = {
      ...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>),
      ref: ref as React.Ref<HTMLAnchorElement>,
      "data-slot": "badge",
      "data-variant": variant ?? "default",
      "data-dot": dot ? "true" : undefined,
      "data-shape": !dot && shape === "counter" ? "counter" : undefined,
      href: href as string,
      target,
      rel: rel ?? (target === "_blank" ? "noopener noreferrer" : undefined),
      className: classes,
      children: content,
    }
    // The router link lives in a context, which only the client has.
    return <LibraryLink {...linkProps} />
  }

  return (
    <span
      ref={ref as React.Ref<HTMLSpanElement>}
      data-slot="badge"
      data-variant={variant ?? "default"}
      data-dot={dot ? "true" : undefined}
      data-shape={!dot && shape === "counter" ? "counter" : undefined}
      {...props}
      className={classes}
    >
      {content}
    </span>
  )
}

Badge.displayName = "Badge"

export { Badge }
