"use client"

import { type VariantProps, cva } from "class-variance-authority"
import { Loader2 } from "lucide-react"
import * as React from "react"

import { renderLinkElement, useRenderLink } from "@/lib/_internal/link-context"
import type { RenderLinkProps } from "@/lib/render-link"
import { cn } from "@/lib/utils"
import { type LibraryClassProps, readLibraryClass } from "../../overlays/_internal/library-class"
import { useTruncationTooltip } from "../../overlays/_internal/tooltip-open"
import { Tooltip } from "../../overlays/tooltip"
import { useAnnounceWhen } from "./announce"
import { useComposedRefs } from "./compose-refs"
import { controlHeight, controlPaddingX } from "./control-size"
import type { ButtonDomProp, ClosedDomProps } from "./dom-props"
import { useLibraryLabels } from "./library-labels"
import { isBlockedLink, isSafeLink } from "./safe-link"
import { ignoreActivation, unavailableHandlers } from "./soft-disabled"
import { omitStyleProps } from "./strip-style-props"

// Every variant has a 1px border (transparent unless it is `outline`), so the
// box of a size is the same in all of them: same height, same width for the
// same label. Each variant names its own border colour, which keeps
// `buttonVariants()` right even where the result is not run through `cn()`.
//
// `aria-disabled` is how a button is unavailable without leaving the tab
// order (while loading, or when it is a link): it loses the pointer cursor
// and every hover and pressed reaction, like a natively disabled one.
// `data-disabled` dims whatever is disabled, a real button or not.
const buttonVariants = cva(
  cn(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-element border text-sm font-medium cursor-pointer",
    "transition focus-visible:focus-outline",
    "motion-safe:pointer-fine:not-aria-disabled:active:scale-[0.98]",
    "disabled:pointer-events-none disabled:opacity-50 data-disabled:opacity-50 aria-disabled:cursor-default",
    "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
    // Forced colours paint the 1px border of every variant (transparent
    // included) in the text colour, so a filled button keeps an outline. On
    // paper the fill is kept, or white text would print on nothing.
    "[print-color-adjust:exact]",
  ),
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground not-aria-disabled:hover:bg-primary-hover not-aria-disabled:active:bg-primary-pressed",
        destructive: "border-transparent bg-destructive text-destructive-foreground state-layer",
        outline: "border-input bg-card text-foreground state-layer",
        secondary: "border-transparent bg-secondary text-secondary-foreground state-layer",
        ghost: "border-transparent state-layer",
        // A link has no box, in forced colours too: no border, the link colour.
        link: "border-transparent text-link underline-offset-4 not-aria-disabled:hover:underline forced-colors:border-[Canvas] forced-colors:text-[LinkText]",
      },
      // The height of the whole box, border included: 32, 40 and 44px.
      size: {
        sm: `${controlHeight.sm} ${controlPaddingX.sm}`,
        md: `${controlHeight.md} ${controlPaddingX.md}`,
        lg: `${controlHeight.lg} ${controlPaddingX.lg}`,
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  },
)

export interface ButtonLabels {
  /** Read to screen-reader users when the button starts loading. */
  loading: string
}

export const defaultButtonLabels: ButtonLabels = {
  loading: "Carregando…",
}

export type ButtonWidth = "fit" | "full"

/**
 * What a button says: text, a number, or a list of them (`Salvar {n}`).
 * `false`, `null` and `undefined` render nothing, for `{cond && "x"}`.
 */
export type ButtonText = string | number | boolean | null | undefined | readonly ButtonText[]

/** The look of a `Button`: one filled primary per area, the rest quieter. */
export type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>["variant"]>

export interface ButtonProps
  extends Omit<
    ClosedDomProps<React.ButtonHTMLAttributes<HTMLButtonElement>, ButtonDomProp>,
    "onClick"
  > {
  /** @default "default" */
  variant?: ButtonVariant
  /**
   * `sm` 32px, `md` 40px, `lg` 44px: the height of the whole box, the same as
   * an `Input`, an `IconButton` or a `Toggle` of that size. @default "md"
   */
  size?: "sm" | "md" | "lg"
  /**
   * `fit` hugs the label. `full` spans its container (`w-full min-w-0`),
   * without altering flex height in a column.
   * @default "fit"
   */
  width?: ButtonWidth
  /**
   * Truncate long text with an ellipsis on a single line instead of overflowing
   * its container, and show the full label in the library's `Tooltip` when
   * truncated. Buttons never wrap to multiple lines.
   * @default false
   */
  truncate?: boolean
  /**
   * Renders the button as a link (`<a>`, or the `UIProvider`'s `renderLink`). Unsafe
   * protocols (`javascript:`, `vbscript:`, `file:`…) are dropped and the
   * control falls back to a `<button>`.
   */
  href?: string
  /** Link target (only with `href`). `"_blank"` also sets `rel="noopener noreferrer"`. */
  target?: React.HTMLAttributeAnchorTarget
  /** Link `rel` (only with `href`). */
  rel?: string
  onClick?: React.MouseEventHandler<HTMLElement>
  /**
   * The action is running. A spinner takes the place of the label, which
   * keeps its space (the width does not change), and the button ignores
   * clicks and the keyboard. It is not natively disabled: it stays focused
   * and is announced as busy and unavailable (`aria-busy`, `aria-disabled`).
   */
  loading?: boolean
  /**
   * `"button"` by default, so a button inside a `<form>` (Cancelar, Voltar,
   * Adicionar item) never submits it by accident. Pass `"submit"` on the
   * button that sends the form. Ignored when `href` renders a link.
   * @default "button"
   */
  type?: "button" | "submit" | "reset"
  /** Text for screen readers. Defaults in `defaultButtonLabels`. */
  labels?: Partial<ButtonLabels>
  /**
   * The label: text only. An icon goes in `icon`, sized and spaced by the
   * library; a button with only an icon is an `IconButton`.
   */
  children?: ButtonText
  /** An icon beside the label (e.g. a lucide-react element). Decorative: the label names the button. */
  icon?: React.ReactNode
  /**
   * Which side of the label the icon goes. `"end"` for "next" and menus
   * ("Continuar →", "Ações ▾").
   * @default "start"
   */
  iconPosition?: "start" | "end"
  ref?: React.Ref<HTMLButtonElement>
}

/**
 * The props of the internal `ButtonWithClass`: any children, and its own
 * classes under the `libraryClass` symbol, which an app cannot write.
 */
type ButtonWithClassProps = Omit<ButtonProps, "children"> &
  LibraryClassProps & {
    children?: React.ReactNode
  }

/** Collects plain text from button children for the truncated-label tooltip. */
function textOfChildren(children: React.ReactNode): string {
  const parts: string[] = []
  React.Children.forEach(children, (child) => {
    if (typeof child === "string" || typeof child === "number") {
      parts.push(String(child))
    }
  })
  return parts.join(" ").trim()
}

/**
 * The button the library composes when a control has to carry its own classes
 * (a calendar day, a pending confirm). Not part of the public API: apps use
 * `Button`, which accepts neither `className` nor `style`.
 */
function ButtonWithClass({
  variant,
  size,
  width = "fit",
  truncate = false,
  href,
  target,
  rel,
  loading = false,
  disabled,
  type,
  labels,
  onClick,
  onPointerEnter,
  onFocus,
  children,
  icon,
  iconPosition = "start",
  ref,
  ...rawProps
}: ButtonWithClassProps) {
  const renderLink = useRenderLink()
  const painted = readLibraryClass(rawProps)
  const props = omitStyleProps(rawProps)
  const hrefIsSafe = isSafeLink(href)

  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    if (isBlockedLink(href)) {
      console.warn(
        `[Button] href "${href}" was blocked because its protocol is not on the allowlist. Rendering a button instead.`,
      )
    }
  }, [href])

  const isLink = hrefIsSafe
  // Two ways of being unavailable:
  // - natively `disabled`, when asked to be and only on a real <button>;
  // - `aria-disabled` plus ignored activation. While loading, because a native
  //   `disabled` in the middle of a save throws the keyboard focus to the page
  //   body. And always on links, where `disabled` means nothing.
  const nativeDisabled = !isLink && Boolean(disabled)
  const softDisabled = Boolean(disabled || loading) && !nativeDisabled
  const appLabels = useLibraryLabels("button")
  useAnnounceWhen(loading, labels?.loading ?? appLabels?.loading ?? defaultButtonLabels.loading)

  const controlRef = React.useRef<HTMLElement | null>(null)
  const labelRef = React.useRef<HTMLSpanElement | null>(null)
  const composedRef = useComposedRefs(controlRef, ref as React.Ref<HTMLElement>)

  const tooltipText = truncate ? textOfChildren(children) : ""
  const truncation = useTruncationTooltip(labelRef, controlRef)

  const measureTruncation = () => {
    if (truncate) truncation.measure()
  }

  let labelContent: React.ReactNode = children
  if (truncate) {
    let assignedRef = false
    labelContent = React.Children.map(children, (child) => {
      if (typeof child === "string" || typeof child === "number") {
        const attachRef = !assignedRef
        assignedRef = true
        return (
          <span
            ref={attachRef ? labelRef : undefined}
            data-slot="button-label"
            className="min-w-0 truncate"
          >
            {child}
          </span>
        )
      }
      return child
    })
  }
  if (icon != null && icon !== false) {
    const iconSlot = (
      <span data-slot="button-icon" aria-hidden="true" className="inline-flex shrink-0">
        {icon}
      </span>
    )
    labelContent =
      iconPosition === "end" ? (
        <>
          {labelContent}
          {iconSlot}
        </>
      ) : (
        <>
          {iconSlot}
          {labelContent}
        </>
      )
  }

  const content = loading ? (
    <>
      {/* Still laid out, so the button keeps its width, and still its name. */}
      <span
        data-slot="button-content"
        className="inline-flex min-w-0 items-center gap-[inherit] opacity-0"
      >
        {labelContent}
      </span>
      <span
        data-slot="button-spinner"
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center"
      >
        <Loader2 className="animate-spin motion-reduce:animate-none" />
      </span>
    </>
  ) : (
    labelContent
  )

  const classes = cn(
    buttonVariants({ variant, size }),
    loading && "relative",
    width === "full" && "w-full min-w-0",
    truncate && "max-w-full min-w-0",
    painted,
  )

  const handlePointerEnter = (event: React.PointerEvent<HTMLElement>) => {
    measureTruncation()
    ;(onPointerEnter as React.PointerEventHandler<HTMLElement> | undefined)?.(event)
  }

  const handleFocus = (event: React.FocusEvent<HTMLElement>) => {
    measureTruncation()
    ;(onFocus as React.FocusEventHandler<HTMLElement> | undefined)?.(event)
  }

  let element: React.ReactElement
  if (isLink && softDisabled) {
    // Links have no native `disabled`: drop `href` so nothing navigates, keep
    // `role="link"` and `tabIndex={0}` so focus and screen readers reach it,
    // and never call `renderLink` without an `href`.
    element = (
      <a
        {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        ref={composedRef as React.Ref<HTMLAnchorElement>}
        // biome-ignore lint/a11y/useSemanticElements: without an href an <a> has no link role of its own.
        role="link"
        tabIndex={props.tabIndex ?? 0}
        data-slot="button"
        data-text-action=""
        data-loading={loading ? "" : undefined}
        data-disabled=""
        className={classes}
        aria-disabled={true}
        aria-busy={loading ? true : props["aria-busy"]}
        onPointerEnter={handlePointerEnter}
        onFocus={handleFocus}
        {...unavailableHandlers(
          props.onKeyDown as React.KeyboardEventHandler<HTMLElement> | undefined,
        )}
        // biome-ignore lint/a11y/useValidAnchor: disabled link intentionally has no href; click is ignored.
        onClick={ignoreActivation}
      >
        {content}
      </a>
    )
  } else if (isLink) {
    const linkProps: RenderLinkProps & Record<string, unknown> = {
      ...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>),
      ref: composedRef as React.Ref<HTMLAnchorElement>,
      "data-slot": "button",
      "data-text-action": "",
      href: href as string,
      target,
      rel: rel ?? (target === "_blank" ? "noopener noreferrer" : undefined),
      className: classes,
      onPointerEnter: handlePointerEnter,
      onFocus: handleFocus,
      onClick,
      children: content,
    }
    element = renderLinkElement(renderLink, linkProps)
  } else {
    element = (
      <button
        ref={composedRef as React.Ref<HTMLButtonElement>}
        type={type ?? "button"}
        // Before the props: an overlay's trigger renames it on purpose
        // (`dialog-trigger`, `dropdown-menu-trigger`).
        data-slot="button"
        {...props}
        // After the props, so no trigger renames it: what ButtonGroup and
        // FilterBar count as a text action (the links have it too).
        data-text-action=""
        // After the props: a menu's trigger passes its own `data-disabled`
        // (empty) through them, and the button's state wins.
        data-loading={loading ? "" : undefined}
        data-disabled={nativeDisabled ? "" : undefined}
        className={classes}
        disabled={nativeDisabled || undefined}
        aria-disabled={softDisabled ? true : props["aria-disabled"]}
        aria-busy={loading ? true : props["aria-busy"]}
        onPointerEnter={handlePointerEnter}
        onFocus={handleFocus}
        // Unavailable, it opens nothing either: a DropdownMenu or a Select
        // around it opens on pointerdown and on keys, not on click.
        {...(softDisabled ? unavailableHandlers(props.onKeyDown) : null)}
        onClick={softDisabled ? ignoreActivation : onClick}
      >
        {content}
      </button>
    )
  }

  if (truncate && tooltipText !== "") {
    return (
      <Tooltip content={tooltipText} open={truncation.open} onOpenChange={truncation.onOpenChange}>
        {element}
      </Tooltip>
    )
  }

  return element
}

function isText(node: React.ReactNode): boolean {
  if (node == null || typeof node === "boolean") return true
  if (typeof node === "string" || typeof node === "number") return true
  if (Array.isArray(node)) return node.every(isText)
  return false
}

/** The text of `children`; an element (an icon, a `<b>`) is dropped. */
function textChildren(children: React.ReactNode): React.ReactNode {
  if (isText(children)) return children
  return React.Children.toArray(children).filter(
    (child) => typeof child === "string" || typeof child === "number",
  )
}

function Button({ children, ...props }: ButtonProps) {
  const text = isText(children)
  const hasLabel = textOfChildren(children) !== ""
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    if (!text) {
      console.warn(
        "[Button] children must be text; elements were dropped. Put an icon in `icon`, or use IconButton for a button with only an icon.",
      )
    } else if (!hasLabel && props.icon != null) {
      console.warn("[Button] a button with only an icon is an IconButton, which takes its label.")
    }
  }, [text, hasLabel, props.icon])
  return <ButtonWithClass {...omitStyleProps(props)}>{textChildren(children)}</ButtonWithClass>
}

Button.displayName = "Button"

export { Button, ButtonWithClass, buttonVariants }
