import { DEFAULT_ALLOWED_LINK_PROTOCOLS, isAllowedUrl } from "@/lib/url"

export function isSafeLink(href: string | null | undefined): href is string {
  return href != null && href !== "" && isAllowedUrl(href, DEFAULT_ALLOWED_LINK_PROTOCOLS)
}

export function isBlockedLink(href: string | null | undefined): boolean {
  return href != null && href !== "" && !isSafeLink(href)
}
