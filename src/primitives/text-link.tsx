"use client"

import { ExternalLinkIcon } from "lucide-react"
import * as React from "react"

import { renderLinkElement, useRenderLink } from "@/lib/_internal/link-context"
import type { RenderLinkProps } from "@/lib/render-link"
import type { ClosedDomProps } from "./_internal/dom-props"
import { useLibraryLabels } from "./_internal/library-labels"
import { isBlockedLink, isSafeLink } from "./_internal/safe-link"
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
   * readers. By default, an address of another site (`https://…`, `//…`,
   * read as the browser reads it) opens in a new tab; a path, `#…` or `?…`
   * stays in the app. Pass `false` for an absolute address of the app itself.
   * @default true for an address of another site, false otherwise
   */
  external?: boolean
  /** Texts for screen readers. Defaults in `defaultTextLinkLabels`. */
  labels?: Partial<TextLinkLabels>
  ref?: React.Ref<HTMLAnchorElement>
}

// An origin no link of the app has. The href is read against it as the
// browser reads it (the spaces around it trimmed, a tab dropped, `\` as `/`,
// `http:` without the slashes): what lands on another origin is not a page
// of the app. No `window`, so the server and the browser agree. It assumes
// the app is served over https: on plain http (localhost, an intranet),
// `https:site.com` without the slashes is read as a path of the app, and
// `http:pagina` as another site.
const APP_ORIGIN = "https://app.invalid"

/** `app`: a path, `#…` or `?…`. `web`: another site. `other`: `mailto:`, `tel:`… */
function destinationOf(href: string): "app" | "web" | "other" {
  let url: URL
  try {
    url = new URL(href, `${APP_ORIGIN}/`)
  } catch {
    return "other"
  }
  if (url.origin === APP_ORIGIN) return "app"
  return url.protocol === "http:" || url.protocol === "https:" ? "web" : "other"
}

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
  const safe = isSafeLink(href)

  React.useEffect(() => {
    if (process.env.NODE_ENV === "production" || !isBlockedLink(href)) return
    console.warn(
      `[TextLink] href "${href}" was blocked because its protocol is not on the allowlist. Rendering the text without a link.`,
    )
  }, [href])

  if (!safe) {
    return (
      <span {...props} data-slot="text-link" data-blocked="">
        {children}
      </span>
    )
  }

  const destination = destinationOf(href)
  const external = externalProp ?? destination === "web"
  // Only a page of the app goes through the router.
  if (external || destination !== "app") {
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
            <ExternalLinkIcon aria-hidden className="ml-0.5 inline size-[0.85em] align-[-0.05em]" />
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
