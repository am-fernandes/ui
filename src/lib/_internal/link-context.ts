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

/**
 * O link da lib como componente de cliente, para um módulo de servidor
 * (`Badge`): lê o `renderLink` aqui, onde o contexto existe. Fica neste
 * arquivo, e não num `_internal` do `Badge`: o build juntaria os dois no
 * mesmo chunk, e o `Badge` deixaria de ser módulo de servidor.
 */
export function LibraryLink(props: RenderLinkProps): React.ReactElement {
  return renderLinkElement(useRenderLink(), props)
}
