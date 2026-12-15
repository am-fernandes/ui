import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { UIProvider } from "../overlays/ui-provider"
import { Table } from "./table"

type Parcela = { n: number; vencimento: string; valor: string }
const parcelas: Parcela[] = [
  { n: 1, vencimento: "10/01/2027", valor: "R$ 1.000,00" },
  { n: 2, vencimento: "10/02/2027", valor: "R$ 1.000,00" },
]

describe("Table", () => {
  it("draws the header and the rows, numbers on the right with lined-up digits", () => {
    render(
      <Table
        aria-label="Parcelas da proposta"
        columns={[
          { header: "Parcela", cell: (p: Parcela) => p.n },
          { header: "Vencimento", cell: (p: Parcela) => p.vencimento },
          { header: "Valor", cell: (p: Parcela) => p.valor, numeric: true },
        ]}
        rows={parcelas}
        getRowId={(p) => String(p.n)}
        caption="Valores em reais"
      />,
    )
    const table = screen.getByRole("table", { name: "Parcelas da proposta" })
    expect(screen.getAllByRole("columnheader").map((h) => h.textContent)).toEqual([
      "Parcela",
      "Vencimento",
      "Valor",
    ])
    expect(screen.getByRole("columnheader", { name: "Valor" })).toHaveClass("text-right")
    expect(screen.getAllByRole("columnheader")[0]).toHaveAttribute("scope", "col")
    const rows = screen.getAllByRole("row")
    expect(rows).toHaveLength(3)
    const valor = screen.getAllByRole("cell", { name: "R$ 1.000,00" })[0] as HTMLElement
    expect(valor).toHaveClass("text-right", "tabular-nums")
    expect(table.querySelector("caption")).toHaveTextContent("Valores em reais")
  })

  it("two columns with the same header each keep their own cells", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {})
    render(
      <Table
        aria-label="Parcelas"
        columns={[
          { header: "Data", cell: (p: Parcela) => p.vencimento },
          { header: "", cell: (p: Parcela) => `#${p.n}` },
          { header: "", cell: (p: Parcela) => p.valor },
        ]}
        rows={parcelas}
        getRowId={(p) => String(p.n)}
      />,
    )
    const first = screen.getAllByRole("row")[1] as HTMLElement
    expect([...first.querySelectorAll("td")].map((td) => td.textContent)).toEqual([
      "10/01/2027",
      "#1",
      "R$ 1.000,00",
    ])
    expect(error).not.toHaveBeenCalled()
    error.mockRestore()
  })

  it("compact makes the rows shorter", () => {
    render(
      <Table
        aria-label="Parcelas"
        density="compact"
        columns={[{ header: "Parcela", cell: (p: Parcela) => p.n }]}
        rows={parcelas}
        getRowId={(p) => String(p.n)}
      />,
    )
    expect(screen.getAllByRole("cell")[0]).toHaveClass("py-2")
    expect(screen.getByRole("table")).toHaveAttribute("data-density", "compact")
  })

  // As the DataTable: a table with no rows says so, under its header.
  it("without rows, says so in one row across the columns, with the app's text", () => {
    const columns = [
      { header: "Parcela", cell: (p: Parcela) => p.n },
      { header: "Vencimento", cell: (p: Parcela) => p.vencimento },
      { header: "Valor", cell: (p: Parcela) => p.valor, numeric: true },
    ]
    const { rerender } = render(
      <Table aria-label="Parcelas" columns={columns} rows={[]} getRowId={(p) => String(p.n)} />,
    )
    expect(screen.getAllByRole("columnheader")).toHaveLength(3)
    const cell = screen.getByRole("cell", { name: "Nenhum resultado." })
    expect(cell).toHaveAttribute("colspan", "3")
    rerender(
      <UIProvider labels={{ dataTable: { empty: "No results." } }}>
        <Table aria-label="Parcelas" columns={columns} rows={[]} getRowId={(p) => String(p.n)} />
      </UIProvider>,
    )
    expect(screen.getByRole("cell", { name: "No results." })).toBeInTheDocument()
  })

  it("drops className and style", () => {
    const props = { className: "border-red-500", style: { width: 10 } } as Record<string, unknown>
    render(
      <Table
        {...props}
        aria-label="Parcelas"
        columns={[{ header: "Parcela", cell: (p: Parcela) => p.n }]}
        rows={parcelas}
        getRowId={(p) => String(p.n)}
      />,
    )
    expect(screen.getByRole("table")).not.toHaveClass("border-red-500")
    expect(screen.getByRole("table")).not.toHaveAttribute("style")
  })
})
