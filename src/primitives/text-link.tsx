"use client"

import { ExternalLinkIcon } from "lucide-react"
import * as React from "react"

import { renderLinkElement, useRenderLink } from "@/lib/_internal/link-context"
import type { RenderLinkProps } from "@/lib/render-link"
import { DEFAULT_ALLOWED_LINK_PROTOCOLS, isAllowedUrl } from "@/lib/url"
import type { ClosedDomProps } from "./_internal/dom-props"
import { useLibraryLabels } from "./_internal/library-labels"
import { omitStyleProps } from "./_internal/strip-style-props"

export interface TextLinkLabels {
  /** Read after the text of a link that opens in a new tab. */
  newTab: string
}

export const defaultTextLinkLabels: TextLinkLabels = {
  newTab: "(abre em nova aba)",
}

export interface TextLinkProps
  extends ClosedDomProps<React.AnchorHTMLAttributes<HTMLAnchorElement>> {
  /**
   * Where it goes. A path (`/propostas/12`) goes through the `UIProvider`'s
   * `renderLink`, so the router navigates without reloading. Unsafe
   * protocols (`javascript:`, `vbscript:`, `file:`…) are dropped and the
   * text renders without a link.
   */
  href: string
  /** The words of the link, inside a sentence ("veja o [contrato]"). */
  children: React.ReactNode
  /**
   * Opens in a new tab, with a ↗ icon and "(abre em nova aba)" for screen
   * readers. By default, every `http(s)://` address is another site and
   * opens in a new tab; a path stays in the app. Pass `false` for an
   * absolute address of the app itself.
   * @default true for an `http(s)://` address, false otherwise
   */
  external?: boolean
  /** Texts for screen readers. Defaults in `defaultTextLinkLabels`. */
  labels?: Partial<TextLinkLabels>
  ref?: React.Ref<HTMLAnchorElement>
}

const ABSOLUTE_WEB = /^(https?:)?\/\//i
/** `mailto:`, `tel:`, `https:`…: an address the router has nothing to do with. */
const HAS_SCHEME = /^[a-z][a-z\d+.-]*:/i

// Underlined, and not only coloured: a link in a sentence must be told apart
// without colour (WCAG 1.4.1). The line thickens on hover; forced colours
// take the system's link colour.
const linkClass =
  "rounded-inner text-link underline decoration-1 underline-offset-4 transition-[text-decoration-thickness] hover:decoration-2 focus-visible:focus-outline forced-colors:text-[LinkText]"

/**
 * A link inside text: a sentence, a table cell, a description ("veja o
 * contrato", "abrir no mapa"). Inherits the size of the text around it.
 * For an action that looks like a button (a call to action, a toolbar), use
 * `Button` with `href`.
 */
function TextLink({
  href,
  children,
  external: externalProp,
  labels,
  ref,
  ...rawProps
}: TextLinkProps) {
  const renderLink = useRenderLink()
  const appLabels = useLibraryLabels("textLink")
  const newTab = labels?.newTab ?? appLabels?.newTab ?? defaultTextLinkLabels.newTab
  const props = omitStyleProps(rawProps)
  const safe = href !== "" && isAllowedUrl(href, DEFAULT_ALLOWED_LINK_PROTOCOLS)

  React.useEffect(() => {
    if (process.env.NODE_ENV === "production" || safe) return
    console.warn(
      `[TextLink] href "${href}" was blocked because its protocol is not on the allowlist. Rendering the text without a link.`,
    )
  }, [href, safe])

  if (!safe) {
    return (
      <span {...props} data-slot="text-link" data-blocked="">
        {children}
      </span>
    )
  }

  const external = externalProp ?? ABSOLUTE_WEB.test(href)
  if (external || HAS_SCHEME.test(href)) {
    return (
      <a
        {...props}
        ref={ref}
        href={href}
        data-slot="text-link"
        data-external={external ? "" : undefined}
        className={linkClass}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
      >
        {children}
        {external ? (
          <>
            <ExternalLinkIcon
              aria-hidden
              className="ml-0.5 inline size-[0.85em] align-[-0.05em] no-underline"
            />
            <span className="sr-only"> {newTab}</span>
          </>
        ) : null}
      </a>
    )
  }

  const linkProps: RenderLinkProps & Record<string, unknown> = {
    ...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>),
    ref,
    href,
    "data-slot": "text-link",
    className: linkClass,
    children,
  }
  return renderLinkElement(renderLink, linkProps)
}

TextLink.displayName = "TextLink"

export { TextLink }
