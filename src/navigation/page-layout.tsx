"use client"

import { ArrowLeftIcon } from "lucide-react"
import * as React from "react"

import { renderLinkElement, useRenderLink } from "@/lib/_internal/link-context"
import type { RenderLinkProps } from "@/lib/render-link"
import { DEFAULT_ALLOWED_LINK_PROTOCOLS, isAllowedUrl } from "@/lib/url"
import { cn } from "@/lib/utils"
import type { ClosedDomProps } from "../primitives/_internal/dom-props"
import { omitStyleProps } from "../primitives/_internal/strip-style-props"
import { Avatar } from "../primitives/avatar"
import { ButtonGroup } from "../primitives/button-group"
import { Typography } from "../primitives/typography"
import { Breadcrumb, type BreadcrumbItemData } from "./breadcrumb"

export type PageLayoutWidth = "full" | "narrow"

export interface PageLayoutBack {
  /** Where it goes: the list the page came from. */
  href: string
  /** What it says, beside the arrow ("Leads", "Voltar para propostas"). */
  label: string
}

export interface PageLayoutAvatar {
  /** The photo. Without it (or while it loads, or if it fails), `fallback`. */
  src?: string
  /** Who it is: the person's name. */
  alt: string
  /** The initials shown without a photo: "AS". */
  fallback: string
}

export interface PageLayoutProps
  extends Omit<ClosedDomProps<React.HTMLAttributes<HTMLDivElement>>, "title"> {
  /** The name of the page: its one `h1`. */
  title: React.ReactNode
  /** One line under the title: what the page is for. */
  description?: React.ReactNode
  /**
   * The face of the record the page is about (a client, a broker), at the
   * left of the title.
   */
  avatar?: PageLayoutAvatar
  /** Where the page sits ("Início › Leads › Ana"), above the title. */
  breadcrumb?: BreadcrumbItemData[]
  /**
   * A link back, above the title, for a page reached from a list (a lead,
   * a proposal). Give either this or `breadcrumb`.
   */
  back?: PageLayoutBack
  /**
   * The page's actions ("Novo lead"), at the right of the title; under it on
   * a narrow screen.
   */
  actions?: React.ReactNode
  /**
   * `narrow` (up to 768px) for a form or settings, which read badly across a
   * wide screen; `full` for tables, dashboards and calendars.
   * @default "full"
   */
  width?: PageLayoutWidth
  /** The content, one block under the other, 24px apart. */
  children: React.ReactNode
  ref?: React.Ref<HTMLDivElement>
}

/**
 * The frame of a page inside `AppShell`: breadcrumb or link back, the title
 * as the page's `h1` with its description and actions, then the content
 * 24px apart. In place of a hand-written `header` with `flex justify-between`
 * and a `space-y-6` around the page.
 */
function PageLayout({
  title,
  description,
  avatar,
  breadcrumb,
  back,
  actions,
  width = "full",
  children,
  ref,
  ...rawProps
}: PageLayoutProps) {
  const props = omitStyleProps(rawProps)
  const renderLink = useRenderLink()

  const backIsSafe = back != null && isAllowedUrl(back.href, DEFAULT_ALLOWED_LINK_PROTOCOLS)
  const both = breadcrumb != null && back != null
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    if (both) {
      console.warn(
        "[PageLayout] got both `breadcrumb` and `back`: give one. The breadcrumb already links back.",
      )
    }
  }, [both])

  const backLink = backIsSafe
    ? renderLinkElement(renderLink, {
        href: (back as PageLayoutBack).href,
        "data-slot": "page-layout-back",
        className:
          "inline-flex w-fit items-center gap-1 rounded-inner text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:focus-outline [&_svg]:size-4",
        children: (
          <>
            <ArrowLeftIcon aria-hidden />
            {(back as PageLayoutBack).label}
          </>
        ),
      } as RenderLinkProps)
    : null

  return (
    <div
      ref={ref}
      {...props}
      data-slot="page-layout"
      data-width={width}
      className={cn("flex w-full min-w-0 flex-col gap-6", width === "narrow" && "max-w-3xl")}
    >
      <header data-slot="page-layout-header" className="flex min-w-0 flex-col gap-2">
        {breadcrumb ? <Breadcrumb items={breadcrumb} /> : null}
        {backLink}
        <div className="flex min-w-0 flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="flex min-w-0 items-center gap-4">
            {avatar != null ? (
              <Avatar src={avatar.src} alt={avatar.alt} fallback={avatar.fallback} size="lg" />
            ) : null}
            <div className="flex min-w-0 flex-col gap-1">
              <Typography variant="heading" as="h1">
                {title}
              </Typography>
              {description != null ? <Typography tone="muted">{description}</Typography> : null}
            </div>
          </div>
          {actions != null ? (
            <ButtonGroup width="fit" align="end">
              {actions}
            </ButtonGroup>
          ) : null}
        </div>
      </header>
      {children}
    </div>
  )
}

PageLayout.displayName = "PageLayout"

export { PageLayout }
