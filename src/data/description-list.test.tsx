import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { DescriptionList } from "./description-list"

describe("DescriptionList", () => {
  it("pairs each label with its value, and an empty value reads —", () => {
    render(
      <DescriptionList
        items={[
          { label: "CPF", value: "123.456.789-09" },
          { label: "Telefone", value: null },
          { label: "E-mail", value: "", wide: true },
        ]}
      />,
    )
    const terms = screen.getAllByRole("term").map((t) => t.textContent)
    const values = screen.getAllByRole("definition").map((d) => d.textContent)
    expect(terms).toEqual(["CPF", "Telefone", "E-mail"])
    expect(values).toEqual(["123.456.789-09", "—", "—"])
  })

  // `value={lead.temFgts && "Sim"}` gives `false`: React draws nothing, so
  // the cell was empty instead of "—".
  it("reads — for what React draws as nothing, and keeps 0", () => {
    render(
      <DescriptionList
        items={[
          { label: "FGTS", value: false },
          { label: "Flag", value: true },
          { label: "Telefones", value: [] },
          { label: "Obs.", value: "   " },
          { label: "Lista", value: [null, ""] },
          { label: "Dependentes", value: 0 },
        ]}
      />,
    )
    const values = screen.getAllByRole("definition").map((d) => d.textContent)
    expect(values).toEqual(["—", "—", "—", "—", "—", "0"])
  })

  it("follows its own width: 2 columns from @lg, and a wide item takes the row", () => {
    const { container } = render(
      <DescriptionList
        columns={3}
        items={[
          { label: "CPF", value: "1" },
          { label: "Endereço", value: "Rua A", wide: true },
        ]}
      />,
    )
    const root = container.firstElementChild as HTMLElement
    expect(root).toHaveClass("@container")
    expect(root.querySelector("dl")).toHaveClass(
      "grid-cols-1",
      "@lg:grid-cols-2",
      "@3xl:grid-cols-3",
    )
    const items = root.querySelectorAll('[data-slot="description-list-item"]')
    expect(items[1]).toHaveClass("col-span-full")
    expect(root.querySelector("dd")).toHaveClass("tabular-nums")
  })

  it("drops className and style", () => {
    const props = { className: "grid-cols-9", style: { color: "red" } } as Record<string, unknown>
    const { container } = render(<DescriptionList {...props} items={[]} />)
    const root = container.firstElementChild as HTMLElement
    expect(root).not.toHaveClass("grid-cols-9")
    expect(root).not.toHaveAttribute("style")
  })
})
