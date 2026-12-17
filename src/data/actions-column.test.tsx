import { render, screen, within } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { UIProvider } from "../overlays/ui-provider"
import { Button } from "../primitives/button"
import { actionsColumn } from "./columns"
import { DataTable } from "./data-table"

type Lead = { id: string; nome: string }
const leads: Lead[] = [
  { id: "1", nome: "Ana" },
  { id: "2", nome: "Bruno" },
]

const columns = [
  { accessorKey: "nome", header: "Nome" },
  actionsColumn<Lead>({ cell: (lead) => <Button size="sm">{`Abrir ${lead.nome}`}</Button> }),
]

describe("actionsColumn", () => {
  it("names its header for a screen reader only, at the right, without sorting", () => {
    render(
      <DataTable
        aria-label="Leads"
        columns={columns}
        data={leads}
        getRowId={(l) => l.id}
        sortableColumns={["nome"]}
      />,
    )
    const header = screen.getByRole("columnheader", { name: "Ações" })
    expect(within(header).getByText("Ações")).toHaveClass("sr-only")
    expect(within(header).queryByRole("button")).not.toBeInTheDocument()
    expect(header).toHaveClass("text-right")
    expect(screen.getByRole("button", { name: "Abrir Ana" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Abrir Bruno" })).toBeInTheDocument()
  })

  it("reads its header from the table's labels, and from UIProvider", () => {
    const { unmount } = render(
      <DataTable
        aria-label="Leads"
        columns={columns}
        data={leads}
        getRowId={(l) => l.id}
        labels={{ actions: "Actions" }}
      />,
    )
    expect(screen.getByRole("columnheader", { name: "Actions" })).toBeInTheDocument()
    unmount()
    render(
      <UIProvider labels={{ dataTable: { actions: "Acciones" } }}>
        <DataTable aria-label="Leads" columns={columns} data={leads} getRowId={(l) => l.id} />
      </UIProvider>,
    )
    expect(screen.getByRole("columnheader", { name: "Acciones" })).toBeInTheDocument()
  })

  it("stays out of the exported file", () => {
    const column = actionsColumn<Lead>({ cell: () => null })
    expect(column.meta).toMatchObject({ export: false, align: "right" })
    expect(column.enableSorting).toBe(false)
    expect(column.id).toBe("actions")
  })
})
