"use client"

import * as React from "react"

import { RenderLinkContext } from "./_internal/link-context"

/**
 * O que a lib entrega para o link de um item de navegação: tudo que um `<a>`
 * aceita, com `href` sempre presente. Inclui `className`, `aria-current`,
 * `children` e o `onClick` da própria lib (que fecha o menu no celular, por
 * exemplo), então repasse tudo ao elemento que você renderizar.
 */
export interface RenderLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string
  ref?: React.Ref<HTMLAnchorElement>
}

/**
 * Troca o `<a>` da lib pelo link do seu roteador, sem recarregar a página.
 * Dado uma vez, no `UIProvider` (ou no `LinkProvider`), vale para todo link
 * da lib: `TextLink`, `Button`/`Badge`/`Token` com `href`, `Breadcrumb`
 * (inclusive as etapas escondidas), `Pagination`, o `back` do `PageLayout`,
 * os itens com `href` do `DropdownMenu` e os itens do `AppShell`.
 *
 * ```tsx
 * // React Router
 * <UIProvider renderLink={({ href, ...props }) => <Link to={href} {...props} />}>
 * // Next.js
 * <UIProvider renderLink={(props) => <Link {...props} />}>
 * ```
 */
export type RenderLink = (props: RenderLinkProps) => React.ReactElement

export interface LinkProviderProps {
  /** O link do roteador, para todos os links da lib dentro dele. */
  renderLink?: RenderLink
  children?: React.ReactNode
}

/**
 * Dá o link do roteador a todos os links da lib dentro dele. O `UIProvider`
 * já o monta com a sua prop `renderLink`; use este sozinho só se você monta
 * as peças do provider soltas.
 */
export function LinkProvider({ renderLink, children }: LinkProviderProps) {
  const outer = React.useContext(RenderLinkContext)
  return React.createElement(RenderLinkContext.Provider, { value: renderLink ?? outer }, children)
}
