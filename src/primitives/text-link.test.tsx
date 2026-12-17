import { render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { LinkProvider, type RenderLink } from "@/lib/render-link"
import { UIProvider } from "../overlays/ui-provider"
import { TextLink } from "./text-link"

const routerLink: RenderLink = ({ href, ...props }) => (
  <a data-router-link={href} href={href} {...props} />
)

describe("TextLink", () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("a LinkProvider without renderLink keeps the router of the one around it", () => {
    render(
      <LinkProvider renderLink={routerLink}>
        <LinkProvider>
          <TextLink href="/contrato">Contrato</TextLink>
        </LinkProvider>
      </LinkProvider>,
    )
    expect(screen.getByRole("link", { name: "Contrato" })).toHaveAttribute(
      "data-router-link",
      "/contrato",
    )
  })

  it("takes a path through the router, underlined, in the sentence", () => {
    render(
      <LinkProvider renderLink={routerLink}>
        <p>
          Veja o <TextLink href="/contratos/12">contrato</TextLink>.
        </p>
      </LinkProvider>,
    )
    const link = screen.getByRole("link", { name: "contrato" })
    expect(link).toHaveAttribute("data-router-link", "/contratos/12")
    expect(link).toHaveAttribute("data-slot", "text-link")
    expect(link).toHaveClass("underline", "text-link")
    expect(link).not.toHaveAttribute("target")
  })

  it("opens another site in a new tab, with the icon and a note for screen readers", () => {
    render(
      <LinkProvider renderLink={routerLink}>
        <TextLink href="https://www.gov.br/receitafederal">Receita Federal</TextLink>
      </LinkProvider>,
    )
    const link = screen.getByRole("link", { name: "Receita Federal (abre em nova aba)" })
    expect(link).toHaveAttribute("target", "_blank")
    expect(link).toHaveAttribute("rel", "noopener noreferrer")
    expect(link).not.toHaveAttribute("data-router-link")
    expect(link.querySelector("svg")).toHaveAttribute("aria-hidden", "true")
  })

  // The browser trims the spaces, drops a tab, reads `\` as `/` and an
  // `http:` without slashes as http://: each of these leaves the app.
  it.each([
    " https://evil.com",
    "/\\evil.com",
    "\\\\evil.com",
    "http:evil.com",
    "ht\ttps://evil.com",
  ])("%j is another site, read as the browser reads it", (href) => {
    const renderLink = vi.fn(routerLink)
    render(
      <LinkProvider renderLink={renderLink}>
        <TextLink href={href}>site</TextLink>
      </LinkProvider>,
    )
    const link = screen.getByRole("link", { name: "site (abre em nova aba)" })
    expect(link).toHaveAttribute("target", "_blank")
    expect(link).toHaveAttribute("rel", "noopener noreferrer")
    expect(renderLink).not.toHaveBeenCalled()
  })

  it.each(["/propostas", "propostas", "#contrato", "?pagina=2"])(
    "%j is a page of the app: through the router",
    (href) => {
      render(
        <LinkProvider renderLink={routerLink}>
          <TextLink href={href}>página</TextLink>
        </LinkProvider>,
      )
      const link = screen.getByRole("link", { name: "página" })
      expect(link).toHaveAttribute("data-router-link", href)
      expect(link).not.toHaveAttribute("target")
    },
  )

  it("external={false} keeps an absolute address of the app in the same tab", () => {
    render(
      <TextLink href="https://app.amfernandes.com.br/leads" external={false}>
        Leads
      </TextLink>,
    )
    const link = screen.getByRole("link", { name: "Leads" })
    expect(link).not.toHaveAttribute("target")
    expect(link).not.toHaveAttribute("data-external")
  })

  it("mailto and tel are plain links: no router, no new tab", () => {
    render(
      <LinkProvider renderLink={routerLink}>
        <TextLink href="mailto:contato@exemplo.com">contato@exemplo.com</TextLink>
        <TextLink href="tel:+5511999990000">(11) 99999-0000</TextLink>
      </LinkProvider>,
    )
    for (const name of ["contato@exemplo.com", "(11) 99999-0000"]) {
      const link = screen.getByRole("link", { name })
      expect(link).not.toHaveAttribute("data-router-link")
      expect(link).not.toHaveAttribute("target")
    }
  })

  it("drops an unsafe protocol: the text stays, without a link, and a warning", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(<TextLink href="javascript:alert(1)">clique</TextLink>)
    expect(screen.queryByRole("link")).toBeNull()
    expect(screen.getByText("clique")).toHaveAttribute("data-blocked")
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("[TextLink]"))
  })

  it("an empty href is no link and no warning: it was never blocked", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(<TextLink href="">clique</TextLink>)
    expect(screen.queryByRole("link")).toBeNull()
    expect(screen.getByText("clique")).toBeInTheDocument()
    expect(warn).not.toHaveBeenCalled()
  })

  it("the note comes from UIProvider labels, and the prop wins", () => {
    render(
      <UIProvider
        theme={false}
        toaster={false}
        titleTooltips={false}
        labels={{ textLink: { newTab: "(opens in a new tab)" } }}
      >
        <TextLink href="https://example.com/a">Docs</TextLink>
        <TextLink href="https://example.com/b" labels={{ newTab: "(nova janela)" }}>
          Ajuda
        </TextLink>
      </UIProvider>,
    )
    expect(screen.getByRole("link", { name: "Docs (opens in a new tab)" })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Ajuda (nova janela)" })).toBeInTheDocument()
  })

  it("ignores className and style at runtime", () => {
    const props = { className: "text-red-500", style: { color: "red" } } as Record<string, unknown>
    render(
      <TextLink href="/x" {...props}>
        x
      </TextLink>,
    )
    const link = screen.getByRole("link", { name: "x" })
    expect(link).not.toHaveClass("text-red-500")
    expect(link).not.toHaveAttribute("style")
  })
})
