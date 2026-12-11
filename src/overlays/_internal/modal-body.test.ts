import type * as React from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { keepFocusRingInView } from "./modal-body"

/** The body spans 100–300 on screen, with `scroll-padding` of 8px. */
function setup(control: { top: number; height: number }) {
  const body = document.createElement("div")
  body.style.scrollPaddingTop = "8px"
  const field = document.createElement("input")
  body.append(field)
  document.body.append(body)
  body.getBoundingClientRect = () => ({ top: 100, bottom: 300 }) as DOMRect
  field.getBoundingClientRect = () =>
    ({ top: control.top, bottom: control.top + control.height }) as DOMRect
  let scrolled = 0
  Object.defineProperty(body, "scrollTop", {
    get: () => 500 + scrolled,
    set: (value: number) => {
      scrolled = value - 500
    },
  })
  const frames: FrameRequestCallback[] = []
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((frame) => {
    frames.push(frame)
    return frames.length
  })
  /** Focuses `target`, runs `meanwhile` before the next frame, then the frame. */
  const focus = (target: HTMLElement = field, meanwhile?: () => void) => {
    target.focus()
    keepFocusRingInView({
      currentTarget: body,
      target,
    } as unknown as React.FocusEvent<HTMLElement>)
    meanwhile?.()
    for (const frame of frames.splice(0)) frame(0)
    return scrolled
  }
  return { body, field, focus }
}

afterEach(() => {
  vi.restoreAllMocks()
  document.body.replaceChildren()
})

describe("keepFocusRingInView", () => {
  it("moves a control left at the top edge down to 8px from it", () => {
    expect(setup({ top: 99, height: 38 }).focus()).toBe(-9)
  })

  it("moves a control left at the bottom edge up to 8px from it", () => {
    expect(setup({ top: 262, height: 40 }).focus()).toBe(10)
  })

  it("leaves a control that already has the room where it is", () => {
    expect(setup({ top: 150, height: 40 }).focus()).toBe(0)
  })

  it("keeps the top of a control taller than the body in view", () => {
    expect(setup({ top: 120, height: 400 }).focus()).toBe(12)
  })

  it("does nothing when the body itself takes the focus", () => {
    const { body, focus } = setup({ top: 99, height: 38 })
    body.tabIndex = -1
    expect(focus(body)).toBe(0)
  })

  it("does nothing for a focus in a layer opened from the body, portaled elsewhere", () => {
    const { body, focus } = setup({ top: 400, height: 30 })
    // The popover's button: React bubbles its focus to the body's onFocus,
    // but it lives outside the body in the DOM.
    const popoverButton = document.createElement("button")
    popoverButton.getBoundingClientRect = () => ({ top: 400, bottom: 430 }) as DOMRect
    document.body.append(popoverButton)
    expect(body.contains(popoverButton)).toBe(false)
    expect(focus(popoverButton)).toBe(0)
  })

  it("does nothing when the focus has moved on by the next frame", () => {
    const { field, focus } = setup({ top: 99, height: 38 })
    const other = document.createElement("button")
    document.body.append(other)
    expect(focus(field, () => other.focus())).toBe(0)
  })
})
