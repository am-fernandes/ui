import { render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { LinkProvider, type RenderLink } from "@/lib/render-link"
import { Button } from "../primitives/button"
import { PageLayout } from "./page-layout"

const routerLink: RenderLink = ({ href, ...props }) => (
  <a data-router-link={href} href={href} {...props} />
)

describe("PageLayout", () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("gives the page one h1, its description, its actions and the content", () => {
    render(
      <PageLayout
        title="Leads"
        description="Contatos dos portais, do site e do plantão."
        actions={<Button>Novo lead</Button>}
      >
        <p>Tabela</p>
      </PageLayout>,
    )
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1)
    expect(screen.getByRole("heading", { level: 1, name: "Leads" })).toBeInTheDocument()
    expect(screen.getByText("Contatos dos portais, do site e do plantão.")).toBeInTheDocument()
    const header = screen.getByRole("banner")
    expect(header).toContainElement(screen.getByRole("button", { name: "Novo lead" }))
    expect(header).not.toContainElement(screen.getByText("Tabela"))
  })

  it("puts the record's face at the left of the title, with its initials without a photo", () => {
    render(
      <PageLayout title="Ana Souza" avatar={{ alt: "Ana Souza", fallback: "AS" }}>
        <p>Dados</p>
      </PageLayout>,
    )
    const header = screen.getByRole("banner")
    expect(header).toHaveTextContent("AS")
    expect(header.querySelector('[data-slot="avatar"]')).toHaveAttribute("data-size", "lg")
    expect(screen.getByRole("heading", { level: 1, name: "Ana Souza" })).toBeInTheDocument()
  })

  it("narrow keeps forms and settings to 768px", () => {
    const { container, rerender } = render(
      <PageLayout title="Configurações" width="narrow">
        <p>Form</p>
      </PageLayout>,
    )
    const page = () => container.querySelector('[data-slot="page-layout"]') as HTMLElement
    expect(page()).toHaveClass("max-w-3xl", "gap-6")
    rerender(
      <PageLayout title="Leads">
        <p>Tabela</p>
      </PageLayout>,
    )
    expect(page()).not.toHaveClass("max-w-3xl")
  })

  it("the breadcrumb sits above the title", () => {
    render(
      <PageLayout
        title="Ana Souza"
        breadcrumb={[{ label: "Leads", href: "/leads" }, { label: "Ana Souza" }]}
      >
        <p>Detalhe</p>
      </PageLayout>,
    )
    const nav = screen.getByRole("navigation", { name: "Trilha de navegação" })
    const h1 = screen.getByRole("heading", { level: 1 })
    expect(nav.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it("the link back goes through the router", () => {
    render(
      <LinkProvider renderLink={routerLink}>
        <PageLayout title="Ana Souza" back={{ href: "/leads", label: "Leads" }}>
          <p>Detalhe</p>
        </PageLayout>
      </LinkProvider>,
    )
    const back = screen.getByRole("link", { name: "Leads" })
    expect(back).toHaveAttribute("data-router-link", "/leads")
    expect(back.querySelector("svg")).toHaveAttribute("aria-hidden", "true")
  })

  it("an unsafe link back is dropped; breadcrumb and back together warn", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <PageLayout
        title="Ana"
        breadcrumb={[{ label: "Leads", href: "/leads" }, { label: "Ana" }]}
        back={{ href: "javascript:alert(1)", label: "Voltar" }}
      >
        <p>x</p>
      </PageLayout>,
    )
    expect(screen.queryByRole("link", { name: "Voltar" })).toBeNull()
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("[PageLayout]"))
  })
})
