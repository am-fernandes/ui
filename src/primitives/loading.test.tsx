import { act, render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Card } from "../data/card"
import { UIProvider } from "../overlays/ui-provider"
import { Avatar } from "./avatar"
import { Badge } from "./badge"
import { Skeleton, SkeletonGroup } from "./skeleton"
import { Typography } from "./typography"

describe("Skeleton variant", () => {
  it("sizes the block by what it stands for", () => {
    const { container } = render(
      <SkeletonGroup>
        <Skeleton variant="title" />
        <Skeleton variant="avatar" />
        <Skeleton variant="control" />
        <Skeleton variant="block" />
      </SkeletonGroup>,
    )
    const [title, avatar, control, block] = Array.from(
      container.querySelectorAll('[data-slot="skeleton"]'),
    )
    expect(title).toHaveClass("h-6", "w-1/2", "rounded-inner")
    expect(avatar).toHaveClass("size-10", "rounded-full")
    expect(avatar).toHaveAttribute("data-shape", "circle")
    expect(control).toHaveClass("h-control-md", "w-full")
    expect(block).toHaveClass("h-40", "w-full")
  })

  it("text with lines draws a paragraph whose last line is shorter", () => {
    const { container } = render(<Skeleton variant="text" lines={3} />)
    const lines = container.querySelectorAll('[data-slot="skeleton-line"]')
    expect(lines).toHaveLength(3)
    expect(lines[0]).toHaveClass("w-full")
    expect(lines[2]).toHaveClass("w-2/3")
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true")
  })

  it("text with lines keeps the width given to it", () => {
    const { container } = render(<Skeleton variant="text" lines={3} width="40" />)
    expect(container.firstElementChild).toHaveClass("w-40")
    expect(container.firstElementChild).not.toHaveClass("w-full")
  })

  it("text with lines gives height and shape to each line", () => {
    const { container } = render(<Skeleton variant="text" lines={3} height="3" shape="circle" />)
    const lines = container.querySelectorAll('[data-slot="skeleton-line"]')
    expect(lines).toHaveLength(3)
    for (const line of lines) {
      expect(line).toHaveClass("h-3", "rounded-full")
      expect(line).not.toHaveClass("h-4")
      expect(line).not.toHaveClass("rounded-inner")
    }
  })

  it("width and height still override the variant", () => {
    const { container } = render(<Skeleton variant="button" width="40" />)
    expect(container.firstElementChild).toHaveClass("w-40", "h-control-md")
    expect(container.firstElementChild).not.toHaveClass("w-24")
  })
})

describe("loading on the components", () => {
  it("Card keeps its title and puts lines of skeleton in the content, said once", () => {
    render(
      <Card title="Leads do mês" loading>
        <p>42</p>
      </Card>,
    )
    expect(screen.getByRole("heading", { name: "Leads do mês" })).toBeInTheDocument()
    expect(screen.queryByText("42")).toBeNull()
    expect(screen.getByRole("status")).toBeInTheDocument()
    expect(document.querySelector('[data-slot="card"]')).toHaveAttribute("aria-busy", "true")
    expect(document.querySelectorAll('[data-slot="skeleton-line"]')).toHaveLength(3)
  })

  it("Typography turns its words into a bar in the variant's font", () => {
    render(
      <Typography variant="heading" as="h1" loading>
        Ana Souza
      </Typography>,
    )
    const heading = document.querySelector("h1") as HTMLElement
    expect(heading).toHaveAttribute("aria-busy", "true")
    expect(heading).toHaveClass("text-3xl")
    const bar = heading.querySelector('[data-slot="skeleton-text"]')
    expect(bar).toHaveAttribute("aria-hidden", "true")
    expect(bar).toHaveTextContent("Ana Souza")
  })

  // The bar is hidden: an empty heading would still be listed by a screen reader.
  it("a heading in loading is named for screen readers, from labels.skeleton", () => {
    const { unmount } = render(
      <Typography variant="heading" as="h1" loading>
        Ana Souza
      </Typography>,
    )
    expect(screen.getByRole("heading", { level: 1, name: "Carregando…" })).toBeInTheDocument()
    unmount()
    render(
      <UIProvider
        theme={false}
        toaster={false}
        titleTooltips={false}
        labels={{ skeleton: { loading: "Loading…" } }}
      >
        <Typography variant="title" loading>
          Propostas
        </Typography>
        <Typography loading>Um parágrafo ainda carregando.</Typography>
      </UIProvider>,
    )
    expect(screen.getByRole("heading", { level: 2, name: "Loading…" })).toBeInTheDocument()
    expect(document.querySelector("p .sr-only")).toBeNull()
  })

  // A status region reads its whole text: a name written as text inside the
  // heading joined the group's own "Carregando…", and the group said it twice.
  it("inside a SkeletonGroup, a heading in loading is named without adding to what the group reads", async () => {
    render(
      <SkeletonGroup>
        <Typography variant="title" loading>
          Propostas
        </Typography>
        <Typography loading>Um parágrafo ainda carregando.</Typography>
      </SkeletonGroup>,
    )
    const group = screen.getByRole("status")
    // The group writes its own words a moment after it appears.
    await act(() => new Promise((resolve) => setTimeout(resolve, 150)))
    expect(group.textContent?.match(/Carregando…/g)).toHaveLength(1)
    expect(screen.getByRole("heading", { level: 2, name: "Carregando…" })).toBeInTheDocument()
  })

  it("a heading in loading keeps the name the app gave it", () => {
    render(
      <>
        <span id="titulo-proposta">Proposta 12</span>
        <Typography variant="title" loading aria-label="Proposta 12">
          Proposta 12
        </Typography>
        <Typography variant="title" as="h3" loading aria-labelledby="titulo-proposta">
          Proposta 12
        </Typography>
      </>,
    )
    expect(screen.getByRole("heading", { level: 2, name: "Proposta 12" })).toBeInTheDocument()
    expect(screen.getByRole("heading", { level: 3, name: "Proposta 12" })).toBeInTheDocument()
  })

  it("Avatar is a circle of skeleton of its size", () => {
    const { container } = render(<Avatar alt="Ana" fallback="AS" size="lg" loading />)
    const avatar = container.firstElementChild as HTMLElement
    expect(avatar).toHaveAttribute("data-loading")
    expect(avatar).toHaveAttribute("aria-hidden", "true")
    expect(avatar).toHaveClass("size-12", "rounded-full", "animate-pulse")
    expect(screen.queryByRole("img")).toBeNull()
  })

  it("Badge is a pill of skeleton as wide as its label", () => {
    const { container } = render(
      <Badge variant="success" loading>
        Aprovado
      </Badge>,
    )
    const badge = container.firstElementChild as HTMLElement
    expect(badge).toHaveAttribute("data-loading")
    expect(badge).toHaveClass("animate-pulse", "rounded-inner")
    expect(badge).not.toHaveClass("bg-success")
    expect(badge.querySelector(".invisible")).toHaveTextContent("Aprovado")
  })

  it("Badge with dot loads as a dot, not as a pill with padding", () => {
    const { container } = render(
      <Badge variant="success" dot loading>
        Aprovado
      </Badge>,
    )
    const badge = container.firstElementChild as HTMLElement
    expect(badge).toHaveClass("px-0", "py-0")
    expect(badge).not.toHaveClass("px-2.5")
  })
})
