import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Skeleton, SkeletonGroup, SkeletonText, defaultSkeletonLabels } from "./skeleton"

describe("Skeleton", () => {
  it("renders a div with animate-pulse class", () => {
    const { container } = render(<Skeleton data-testid="skeleton" />)
    const el = container.firstChild as HTMLElement
    expect(el).toBeInTheDocument()
    expect(el.tagName).toBe("DIV")
    expect(el).toHaveClass("animate-pulse")
    expect(el).toHaveAttribute("data-slot", "skeleton")
  })

  // Each block used to be an empty role="status": a table of skeletons was 16
  // live regions with nothing to say.
  it("is hidden from assistive technology: a block is not a status", () => {
    render(<Skeleton data-testid="sk" />)
    const el = screen.getByTestId("sk")
    expect(el).toHaveAttribute("aria-hidden", "true")
    expect(el).not.toHaveAttribute("role")
    expect(el).not.toHaveAttribute("aria-live")
    expect(screen.queryByRole("status")).not.toBeInTheDocument()
  })

  it("sizes the block from the closed scale and supports circle shape", () => {
    const { rerender } = render(<Skeleton width="32" height="11" data-testid="sk" />)
    const el = screen.getByTestId("sk")
    expect(el).toHaveClass("h-11", "w-32", "rounded-inner", "animate-pulse")
    expect(el).toHaveAttribute("data-width", "32")
    expect(el).toHaveAttribute("data-height", "11")
    expect(el).toHaveAttribute("data-shape", "rect")

    rerender(<Skeleton shape="circle" width="12" height="12" data-testid="sk" />)
    expect(el).toHaveClass("rounded-full", "h-12", "w-12")
    expect(el).toHaveAttribute("data-shape", "circle")
  })
})

describe("SkeletonGroup", () => {
  it("is one status for all its blocks, and says what is loading", async () => {
    render(
      <SkeletonGroup>
        {Array.from({ length: 16 }, (_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: placeholders have no id
          <Skeleton key={i} height="4" width="full" />
        ))}
      </SkeletonGroup>,
    )
    const status = screen.getByRole("status")
    expect(screen.getAllByRole("status")).toHaveLength(1)
    // Written after the region exists, so a screen reader reads it.
    expect(await screen.findByText(defaultSkeletonLabels.loading)).toHaveClass("sr-only")
    expect(status).toHaveTextContent(defaultSkeletonLabels.loading)
    expect(status).toHaveAttribute("data-slot", "skeleton-group")
  })

  it("takes the words from labels", async () => {
    render(
      <SkeletonGroup labels={{ loading: "Carregando propostas…" }}>
        <Skeleton height="4" width="full" />
      </SkeletonGroup>,
    )
    expect(await screen.findByText("Carregando propostas…")).toBeInTheDocument()
  })
})

describe("SkeletonText", () => {
  it("is the text itself, hidden, on the skeleton's fill: the bar has the text's width", () => {
    render(<SkeletonText data-testid="t">Contratos</SkeletonText>)
    const el = screen.getByTestId("t")
    expect(el.tagName).toBe("SPAN")
    expect(el).toHaveTextContent("Contratos")
    expect(el).toHaveAttribute("aria-hidden", "true")
    expect(el).toHaveAttribute("data-slot", "skeleton-text")
    expect(el).toHaveClass("animate-pulse", "bg-primary/10", "forced-colors:bg-[GrayText]")
    // One rounded bar per line when the text wraps.
    expect(el).toHaveClass("box-decoration-clone")
    // Hidden, not transparent: no 1:1 contrast for a checker, nothing for
    // forced colours to paint back.
    expect(el.firstElementChild).toHaveClass("invisible")
  })

  // A <div> inside a <p> is invalid HTML: the server HTML and the hydrated
  // page disagreed when the description of a Card was a Skeleton.
  it("goes inside a paragraph and a heading", () => {
    const { container } = render(
      <>
        <p>
          <SkeletonText>Descrição do card</SkeletonText>
        </p>
        <h2>
          <SkeletonText>Título</SkeletonText>
        </h2>
      </>,
    )
    expect(container.querySelector("p > span[data-slot='skeleton-text']")).not.toBeNull()
    expect(container.querySelector("h2 > span[data-slot='skeleton-text']")).not.toBeNull()
  })

  it("takes a ref", () => {
    const ref = { current: null as HTMLSpanElement | null }
    render(<SkeletonText ref={ref}>Vértice</SkeletonText>)
    expect(ref.current).toBeInstanceOf(HTMLSpanElement)
  })
})
