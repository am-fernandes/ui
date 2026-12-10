"use client"

import * as React from "react"

import type { RenderLink, RenderLinkProps } from "../render-link"

/**
 * The router link the app gave to `UIProvider`/`LinkProvider`. Internal: the
 * app sets it through those, and only the library's links read it.
 */
export const RenderLinkContext = React.createContext<RenderLink | undefined>(undefined)

/** O `renderLink` do `UIProvider`/`LinkProvider` mais próximo. */
export function useRenderLink(): RenderLink | undefined {
  return React.useContext(RenderLinkContext)
}

/** Renderiza o link do consumidor quando há `renderLink`; senão, um `<a>`. */
export function renderLinkElement(
  renderLink: RenderLink | undefined,
  props: RenderLinkProps,
): React.ReactElement {
  if (renderLink) return renderLink(props)
  return React.createElement("a", props)
}
