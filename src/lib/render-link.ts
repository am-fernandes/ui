import * as React from "react"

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
 * da lib: `Button`/`Badge`/`Token` com `href`, `Breadcrumb`, `Pagination` e
 * os itens do `AppShell`.
 *
 * ```tsx
 * // React Router
 * <UIProvider renderLink={({ href, ...props }) => <Link to={href} {...props} />}>
 * // Next.js
 * <UIProvider renderLink={(props) => <Link {...props} />}>
 * ```
 */
export type RenderLink = (props: RenderLinkProps) => React.ReactElement

const RenderLinkContext = React.createContext<RenderLink | undefined>(undefined)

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
  return React.createElement(RenderLinkContext.Provider, { value: renderLink }, children)
}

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
