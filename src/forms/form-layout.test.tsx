import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { Button } from "../primitives/button"
import { Input } from "../primitives/input"
import { Textarea } from "../primitives/textarea"
import { FormLayout, FormRow } from "./form-layout"

describe("FormLayout", () => {
  it("is a container with a grid of two columns by default, from its own width", () => {
    const { container } = render(
      <FormLayout>
        <Input label="Nome" />
        <Input label="E-mail" />
      </FormLayout>,
    )
    const layout = container.querySelector('[data-slot="form-layout"]') as HTMLElement
    expect(layout).toHaveClass("@container")
    expect(layout).toHaveAttribute("data-columns", "2")
    const grid = layout.querySelector('[data-slot="form-layout-grid"]') as HTMLElement
    expect(grid).toHaveClass("grid", "grid-cols-1", "gap-4", "@lg:grid-cols-2")
    expect(grid.children).toHaveLength(2)
  })

  it("three columns at 768px of its own width; one column stays one", () => {
    const { container, rerender } = render(
      <FormLayout columns={3}>
        <Input label="Nome" />
      </FormLayout>,
    )
    const grid = () => container.querySelector('[data-slot="form-layout-grid"]') as HTMLElement
    expect(grid()).toHaveClass("@lg:grid-cols-2", "@3xl:grid-cols-3")
    rerender(
      <FormLayout columns={1}>
        <Input label="Nome" />
      </FormLayout>,
    )
    expect(grid().className).not.toMatch(/grid-cols-2/)
  })

  it("puts the actions in the last row, at the right", () => {
    render(
      <FormLayout
        actions={
          <>
            <Button variant="outline">Cancelar</Button>
            <Button type="submit">Salvar</Button>
          </>
        }
      >
        <Input label="Nome" />
      </FormLayout>,
    )
    const actions = screen
      .getByRole("button", { name: "Salvar" })
      .closest('[data-slot="form-layout-actions"]') as HTMLElement
    expect(actions).toHaveClass("col-span-full")
    expect(actions.parentElement?.lastElementChild).toBe(actions)
    expect(actions.querySelector('[data-slot="button-group"]')).toHaveAttribute("data-align", "end")
  })

  it("FormRow takes a whole row; a Textarea is told to by the grid", () => {
    const { container } = render(
      <FormLayout>
        <FormRow>
          <p>Endereço</p>
        </FormRow>
        <Textarea label="Observações" />
      </FormLayout>,
    )
    expect(container.querySelector('[data-slot="form-row"]')).toHaveClass("col-span-full")
    const grid = container.querySelector('[data-slot="form-layout-grid"]') as HTMLElement
    expect(grid.className).toContain("[&>:has([data-slot=textarea])]:col-span-full")
    expect(
      grid.firstElementChild?.nextElementSibling?.querySelector('[data-slot="textarea"]'),
    ).not.toBeNull()
  })

  it("stickyActions turns the row of actions into the bar that stays at the bottom", () => {
    const { container, rerender } = render(
      <FormLayout actions={<Button>Salvar</Button>} stickyActions>
        <Input label="Nome" />
      </FormLayout>,
    )
    const actions = () =>
      container.querySelector('[data-slot="form-layout-actions"]') as HTMLElement
    // The grid's own row sticks, so it stays while the form is on screen.
    expect(actions().parentElement).toHaveAttribute("data-slot", "form-layout-grid")
    expect(actions()).toHaveAttribute("data-sticky", "")
    expect(actions()).toHaveClass(
      "col-span-full",
      "sm:sticky",
      "sm:bottom-0",
      "border-t",
      "bg-background",
    )
    rerender(
      <FormLayout actions={<Button>Salvar</Button>}>
        <Input label="Nome" />
      </FormLayout>,
    )
    expect(actions()).not.toHaveAttribute("data-sticky")
    expect(actions().className).not.toMatch(/sticky/)
  })
})
