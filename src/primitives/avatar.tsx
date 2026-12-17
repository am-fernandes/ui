"use client"

import * as AvatarPrimitive from "@radix-ui/react-avatar"
import * as React from "react"

import { DEFAULT_ALLOWED_RESOURCE_PROTOCOLS, isAllowedUrl } from "@/lib/url"
import { cn } from "@/lib/utils"
import type { ClosedDomProps } from "./_internal/dom-props"
import { skeletonFill } from "./_internal/skeleton-fill"
import { omitStyleProps } from "./_internal/strip-style-props"

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl"

const sizeClasses: Record<AvatarSize, string> = {
  xs: "size-6",
  sm: "size-8",
  md: "size-10",
  lg: "size-12",
  xl: "size-16",
}

export interface AvatarProps
  extends Omit<
    ClosedDomProps<
      React.ComponentProps<typeof AvatarPrimitive.Root>,
      never,
      React.HTMLAttributes<HTMLSpanElement>
    >,
    "children" | "asChild"
  > {
  src?: string
  /**
   * Who or what the avatar is ("Ana Souza"). The accessible name of the whole
   * avatar (`role="img"`), read the same with the photo or with the fallback.
   */
  alt: string
  /**
   * Shown while the photo loads, when it fails or without `src`: initials or
   * an icon (`<UserIcon />`), which the avatar sizes to half its width.
   */
  fallback: React.ReactNode
  /**
   * Diameter on the closed scale: `xs` 24px, `sm` 32px, `md` 40px, `lg` 48px,
   * `xl` 64px. Initials scale proportionally (`35cqi`).
   * @default "md"
   */
  size?: AvatarSize
  /**
   * Allowed URL protocols for `src`. Defaults to `["http:", "https:"]`
   * (`DEFAULT_ALLOWED_RESOURCE_PROTOCOLS`). The list replaces the default, so
   * to accept base64 thumbnails as well, add to it:
   * `[...DEFAULT_ALLOWED_RESOURCE_PROTOCOLS, "data:"]` (`["data:"]` alone
   * would block https photos). `javascript:` is always blocked.
   */
  allowedProtocols?: string[]
  /**
   * Who it is is still loading: a circle of skeleton, the same size, takes
   * its place. Put the area in a `SkeletonGroup` to say it is loading.
   */
  loading?: boolean
  ref?: React.Ref<HTMLSpanElement>
}

function Avatar({
  src,
  alt,
  fallback,
  size = "md",
  allowedProtocols,
  loading = false,
  ref,
  ...rawProps
}: AvatarProps) {
  const props = omitStyleProps(rawProps)
  const allowed = allowedProtocols ?? DEFAULT_ALLOWED_RESOURCE_PROTOCOLS
  const srcIsValid = src != null && src !== "" && isAllowedUrl(src, allowed)

  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    if (src != null && src !== "" && !srcIsValid) {
      console.warn(
        `[Avatar] src "${src}" was blocked because its protocol is not on the allowlist. Falling back to the avatar's fallback content.`,
      )
    }
  }, [src, srcIsValid])

  if (loading) {
    return (
      <span
        ref={ref}
        {...props}
        aria-hidden="true"
        data-slot="avatar"
        data-size={size}
        data-loading=""
        className={cn("flex shrink-0 rounded-full", sizeClasses[size], skeletonFill)}
      />
    )
  }

  return (
    <AvatarPrimitive.Root
      ref={ref}
      data-slot="avatar"
      data-size={size}
      // The name lives on the avatar, so it is the same with the photo, with
      // the initials and while the photo loads.
      role="img"
      aria-label={alt}
      {...props}
      className={cn(
        "@container relative flex shrink-0 overflow-hidden rounded-full",
        sizeClasses[size],
      )}
    >
      {srcIsValid ? (
        <AvatarPrimitive.Image
          data-slot="avatar-image"
          src={src}
          alt=""
          // A photo that is not square is cropped to the centre, not squashed.
          className="aspect-square h-full w-full object-cover"
        />
      ) : null}
      <AvatarPrimitive.Fallback
        data-slot="avatar-fallback"
        aria-hidden="true"
        // Initials at 35% of the width (14px in the default 40px) and an icon
        // at half of it (20px), both scaling with `size`.
        className="flex h-full w-full items-center justify-center rounded-full bg-muted text-[length:35cqi] leading-none [&>svg]:size-1/2"
      >
        {fallback}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  )
}

Avatar.displayName = "Avatar"

export { Avatar }
