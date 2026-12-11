import { CopyIcon, PencilIcon, TrashIcon } from "lucide-react"
import type * as React from "react"

import type { RenderLinkProps } from "../src/lib/render-link"

/*
 * Stand-ins for what an app brings from somewhere else: the router's link, a
 * map, the title bar of a desktop window, a widget of another library, the
 * filled surface of a lib component. They live here, out of the stories, so
 * a story reads as the app writes it (`<Link {...props} />`, `<Map />`) and
 * the code it prints has no class nor style. Each draws only what the story
 * needs, with the tokens of the theme.
 */

type RouterLinkProps = RenderLinkProps & {
  /** Navigates inside the app, as a router does: no page load. */
  onNavigate?: (href: string) => void
}

/** The router's `<Link>` (Next.js, React Router), as `renderLink` gets it. */
export function RouterLink({ href, onNavigate, onClick, ...props }: RouterLinkProps) {
  return (
    <a
      {...props}
      href={href}
      data-router-link=""
      onClick={(event) => {
        onClick?.(event)
        if (!onNavigate || event.defaultPrevented) return
        event.preventDefault()
        onNavigate(href)
      }}
    />
  )
}

/** A map or a board drawn edge to edge by another library. */
export function MapPlaceholder() {
  return (
    <div
      style={{
        display: "grid",
        placeItems: "center",
        height: "100%",
        minHeight: 480,
        background: "var(--muted)",
        color: "var(--muted-foreground)",
        fontSize: 14,
      }}
    >
      Mapa / quadro de borda a borda
    </div>
  )
}

/** The title bar of a desktop window (Electron), drawn above the page. */
export function WindowTitleBar({ title }: { title: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        height: 32,
        padding: "0 10px",
        borderBottom: "1px solid var(--border)",
        fontSize: 12,
        fontWeight: 500,
      }}
    >
      {title}
    </div>
  )
}

/** The toolbar of a widget from another library, whose buttons carry a `title`. */
export function OtherLibraryToolbar() {
  const tools = [
    { title: "Editar", Icon: PencilIcon },
    { title: "Copiar link", Icon: CopyIcon },
    { title: "Excluir", Icon: TrashIcon },
  ]
  return (
    <div style={{ display: "flex", gap: 4 }}>
      {tools.map(({ title, Icon }) => (
        <button key={title} type="button" title={title}>
          <Icon aria-hidden />
        </button>
      ))}
    </div>
  )
}

/** A filled surface (a selected row, a primary banner) around a story's text. */
export function FilledSurface({ children }: { children: React.ReactNode }) {
  return (
    <div
      data-testid="surface"
      style={{
        padding: 16,
        borderRadius: "var(--radius-container)",
        background: "var(--primary)",
        color: "var(--primary-foreground)",
      }}
    >
      {children}
    </div>
  )
}
