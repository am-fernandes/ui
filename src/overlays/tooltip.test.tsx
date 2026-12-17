import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { Button } from "../primitives/button"
import { IconButton } from "../primitives/icon-button"
import { Tooltip } from "./tooltip"

describe("Tooltip", () => {
  it("renders the trigger child", () => {
    render(
      <Tooltip content="ajuda">
        <button type="button">Hover</button>
      </Tooltip>,
    )
    expect(screen.getByRole("button", { name: "Hover" })).toBeInTheDocument()
  })

  it("fires onOpenChange on focus and Escape closes", () => {
    const onOpenChange = vi.fn()
    render(
      <Tooltip content="ajuda" onOpenChange={onOpenChange}>
        <button type="button">Hover</button>
      </Tooltip>,
    )
    fireEvent.focus(screen.getByRole("button", { name: "Hover" }))
    expect(onOpenChange).toHaveBeenCalledWith(true)
    fireEvent.keyDown(document.body, { key: "Escape" })
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("accepts ReactNode as content", () => {
    render(
      <Tooltip content={<strong>rich</strong>} open>
        <button type="button">X</button>
      </Tooltip>,
    )
    const rich = screen.getAllByText("rich")
    expect(rich.length).toBeGreaterThan(0)
  })

  it("opens on keyboard focus when delayDuration=0", async () => {
    render(
      <Tooltip content="tip-focus">
        <button type="button">F</button>
      </Tooltip>,
    )
    fireEvent.focus(screen.getByRole("button", { name: "F" }))
    await waitFor(() => {
      // Radix renders the tooltip content into a portal at the document body.
      const matches = screen.getAllByText("tip-focus")
      expect(matches.length).toBeGreaterThan(0)
    })
  })

  it("hides on blur (closes after focus leaves the trigger)", async () => {
    const onOpenChange = vi.fn()
    render(
      <Tooltip content="tip-blur" onOpenChange={onOpenChange}>
        <button type="button">B</button>
      </Tooltip>,
    )
    const trigger = screen.getByRole("button", { name: "B" })
    fireEvent.focus(trigger)
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
    fireEvent.blur(trigger)
    await waitFor(() => {
      expect(onOpenChange).toHaveBeenLastCalledWith(false)
    })
  })

  it("waits the library's 200ms on hover before opening (no prop changes it)", async () => {
    void (
      <Tooltip
        content="x"
        // @ts-expect-error the wait is the library's
        delayDuration={500}
      >
        x
      </Tooltip>
    )
    void (
      <Tooltip
        content="x"
        // @ts-expect-error the gap to the trigger is the library's
        sideOffset={12}
      >
        x
      </Tooltip>
    )
    vi.useFakeTimers()
    try {
      const onOpenChange = vi.fn()
      render(
        <Tooltip content="tip-delay" onOpenChange={onOpenChange}>
          <button type="button">D</button>
        </Tooltip>,
      )
      // Radix listens to pointerMove (not pointerEnter) for hover detection.
      // The trigger sets pointerType==='touch' as a no-op, so we explicitly
      // pass pointerType: 'mouse'.
      act(() => {
        fireEvent.pointerMove(screen.getByRole("button", { name: "D" }), { pointerType: "mouse" })
      })
      act(() => {
        vi.advanceTimersByTime(150)
      })
      // Before the delay elapses, no open should have fired.
      expect(onOpenChange).not.toHaveBeenCalledWith(true)
      // Advance past the delay — wrap in act so React processes the resulting
      // state update inside the assertion.
      act(() => {
        vi.advanceTimersByTime(60)
      })
      expect(onOpenChange).toHaveBeenCalledWith(true)
    } finally {
      vi.useRealTimers()
    }
  })

  it("propagates side prop to data-side on the content", () => {
    render(
      <Tooltip content="tip-side" open side="right">
        <button type="button">S</button>
      </Tooltip>,
    )
    const content = document.querySelector('[data-slot="tooltip-content"]')
    expect(content).toHaveAttribute("data-side", "right")
  })

  it("respects controlled open=true (renders content without interaction)", () => {
    render(
      <Tooltip content="tip-controlled" open>
        <button type="button">C</button>
      </Tooltip>,
    )
    expect(document.querySelector('[data-slot="tooltip-content"]')).toBeInTheDocument()
  })

  it("respects controlled open=false (does not render content even on focus)", () => {
    render(
      <Tooltip content="tip-locked" open={false}>
        <button type="button">L</button>
      </Tooltip>,
    )
    fireEvent.focus(screen.getByRole("button", { name: "L" }))
    // When open is externally pinned to false, Radix never mounts the content.
    expect(document.querySelector('[data-slot="tooltip-content"]')).toBeNull()
  })

  it("wires aria-describedby on the trigger when open and exposes the tooltip content", () => {
    render(
      <Tooltip content="tip-aria" open>
        <button type="button">A</button>
      </Tooltip>,
    )
    const trigger = screen.getByRole("button", { name: "A" })
    const describedBy = trigger.getAttribute("aria-describedby")
    expect(describedBy).toBeTruthy()
    // Radix appends an extra a11y description node; ensure at least one referenced
    // node carries the tooltip text.
    const ids = describedBy?.split(/\s+/) ?? []
    const referenced = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el != null)
    expect(referenced.length).toBeGreaterThan(0)
    expect(referenced.some((el) => el.textContent?.includes("tip-aria"))).toBe(true)
  })

  it("stamps data-state='delayed-open' or 'instant-open' on the content when open", () => {
    render(
      <Tooltip content="tip-state" open>
        <button type="button">St</button>
      </Tooltip>,
    )
    const content = document.querySelector('[data-slot="tooltip-content"]')
    const state = content?.getAttribute("data-state")
    expect(state).toMatch(/^(delayed-open|instant-open)$/)
  })

  it("closes on Escape via real keyboard input (user-event)", async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(
      <Tooltip content="tip-esc" onOpenChange={onOpenChange}>
        <button type="button">E</button>
      </Tooltip>,
    )
    fireEvent.focus(screen.getByRole("button", { name: "E" }))
    expect(onOpenChange).toHaveBeenCalledWith(true)
    await user.keyboard("{Escape}")
    expect(onOpenChange).toHaveBeenLastCalledWith(false)
  })
})

// A disabled button gets no pointer or focus events, so its tooltip never
// opened: "por que Excluir está desabilitado?" had no answer.
describe("Tooltip on a disabled control", () => {
  it("wraps it in a focusable span that opens the tooltip on focus", async () => {
    render(
      <Tooltip content="Só o gestor pode excluir">
        <button type="button" disabled>
          Excluir
        </button>
      </Tooltip>,
    )
    const button = screen.getByRole("button", { name: "Excluir" })
    const wrapper = button.parentElement as HTMLElement
    expect(wrapper.tagName).toBe("SPAN")
    expect(wrapper).toHaveAttribute("tabindex", "0")
    expect(wrapper).toHaveAttribute("data-slot", "tooltip-trigger")

    await userEvent.tab()
    expect(wrapper).toHaveFocus()
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Só o gestor pode excluir")
    // The explanation is the description of what has the focus.
    expect(wrapper).toHaveAttribute("aria-describedby")
  })

  // ButtonGroup and FilterBar count text actions: the span around a disabled
  // Button is one, the span around a disabled IconButton is not.
  it("marks the span as a text action around a Button, not around an IconButton", () => {
    render(
      <>
        <Tooltip content="Só o gestor aprova">
          <Button disabled>Aprovar</Button>
        </Tooltip>
        <Tooltip content="Só o gestor pode excluir">
          <IconButton icon={<svg />} label="Excluir" tooltip={false} disabled />
        </Tooltip>
      </>,
    )
    const approve = screen.getByRole("button", { name: "Aprovar" }).parentElement
    expect(approve).toHaveAttribute("data-slot", "tooltip-trigger")
    expect(approve).toHaveAttribute("data-text-action", "")
    const remove = screen.getByRole("button", { name: "Excluir" }).parentElement
    expect(remove).toHaveAttribute("data-slot", "tooltip-trigger")
    expect(remove).not.toHaveAttribute("data-text-action")
  })

  it("leaves an enabled control as the trigger itself", () => {
    render(
      <Tooltip content="Excluir proposta">
        <button type="button">Excluir</button>
      </Tooltip>,
    )
    const button = screen.getByRole("button", { name: "Excluir" })
    expect(button).toHaveAttribute("data-slot", "tooltip-trigger")
    expect(button.parentElement?.tagName).not.toBe("SPAN")
  })
})
