import * as React from "react"

/**
 * The scrolling body shared by Dialog, AlertDialog and Sheet.
 *
 * The modal is a column capped at the height of the screen. Title, description
 * and footer keep their size (`shrink-0`); this body is the only part that
 * gives way, and it scrolls.
 *
 * A scroll container clips at its own edge, the focus ring of a control
 * included (2px wide, 3px away). So the body is larger than its content on
 * every side: a negative margin, and the same amount back as padding.
 * Sideways it goes all the way to the edge of the modal, which also puts the
 * scrollbar there instead of next to the fields. Above and below it takes
 * 6px from the gap. `scroll-py-2` stops a control that focus scrolls into
 * view 8px short of the edge, for the same ring. Safari ignores it there
 * (`keepFocusRingInView` makes up for it). When the body itself takes the
 * focus (`useBodyTabStop`), its ring is drawn inside its edge.
 *
 * Keep the class strings literal: Tailwind finds them by scanning the source.
 */
const modalBodyBase =
  "min-h-0 overflow-y-auto overscroll-contain scroll-py-2 -my-1.5 py-1.5 outline-none focus-visible:focus-outline-inset"

/**
 * Sideways the body takes back the modal's padding, whatever its size: it
 * reaches the inner edge of the border, and the scrollbar sits there. With no
 * padding (`"none"`) there is nothing to take back: it keeps only the room a
 * focus ring needs, so a control flush with the corner (the lightbox's
 * "Fechar") keeps its ring.
 */
const BODY_BLEED = {
  default: "-mx-6 px-6",
  compact: "-mx-4 px-4",
  none: "-mx-1.5 px-1.5",
} as const

/**
 * Classes of the scrolling body, for the modal's padding: Dialog's `padding`
 * prop; Sheet and AlertDialog always have the default.
 */
export function modalBodyClass(padding: keyof typeof BODY_BLEED = "default") {
  return `${modalBodyBase} ${BODY_BLEED[padding]}`
}

/**
 * A stop in the Tab order: `tabIndex` 0 or more, not disabled, not hidden.
 * An `<a>` without `href` (an anchor in the terms) reads 0 but takes no
 * focus. `checkVisibility` catches `display: none` from a class; jsdom and
 * older Safari lack it.
 */
function isTabStop(element: Element) {
  return (
    (element as HTMLElement).tabIndex >= 0 &&
    !element.matches(":disabled, input[type=hidden], a:not([href]), area:not([href])") &&
    !element.closest("[hidden], [inert]") &&
    (typeof element.checkVisibility !== "function" ||
      element.checkVisibility({ visibilityProperty: true }))
  )
}

/**
 * Tab stop of the scrolling body. A body that scrolls with nothing to focus
 * inside (terms, a history) only scrolled with the mouse: Tab went from the
 * title straight to the footer (WCAG 2.1.1). While it scrolls and holds no
 * field, button or link, the body itself takes the focus, and the arrows and
 * Page Down scroll it. A form keeps its fields as the stops, and a body that
 * fits gets none, as in DataTable. Measured when the body mounts, when it or
 * a child changes size, and when its content changes. Give `ref` and
 * `tabIndex` to the body.
 */
export function useBodyTabStop() {
  const [body, setBody] = React.useState<HTMLElement | null>(null)
  // The body that needs the stop. A body mounted again (the modal reopened)
  // starts without one until it is measured.
  const [stop, setStop] = React.useState<HTMLElement | null>(null)
  React.useLayoutEffect(() => {
    if (!body) return
    let live = true
    const measure = () => {
      if (!live) return
      const scrolls = body.scrollHeight > body.clientHeight + 1
      const needsStop = scrolls && !Array.from(body.querySelectorAll("*")).some(isTabStop)
      // The stop stays while the body has the focus: taken away, the focus
      // would fall out of the modal. It goes once the focus moves on.
      if (!needsStop && body.ownerDocument.activeElement === body) return
      setStop(needsStop ? body : null)
    }
    measure()
    // The size of a child too: an image that loads grows the content of a
    // side panel, whose body keeps its own size.
    const resize = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure)
    const watched = new WeakSet<Element>()
    const watchSizes = () => {
      for (const element of [body, ...body.children]) {
        if (watched.has(element)) continue
        watched.add(element)
        resize?.observe(element)
      }
    }
    watchSizes()
    const changes = new MutationObserver(() => {
      watchSizes()
      measure()
    })
    changes.observe(body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["disabled", "tabindex", "hidden", "inert", "href", "contenteditable"],
    })
    // After the focus has moved: during `focusout` it may still be here.
    const onFocusOut = () => queueMicrotask(measure)
    body.addEventListener("focusout", onFocusOut)
    return () => {
      live = false
      resize?.disconnect()
      changes.disconnect()
      body.removeEventListener("focusout", onFocusOut)
    }
  }, [body])
  return { ref: setBody, tabIndex: stop !== null && stop === body ? 0 : undefined }
}

/**
 * `onFocus` of the scrolling body. Safari scrolls a control that takes the
 * focus only to the edge of the body: it ignores `scroll-padding` and
 * `scroll-margin` there, and the top or bottom of the ring was cut. After the
 * browser's own scroll, this one moves the body the rest of the way, to the
 * same 8px the other browsers leave. Where the control already has that room,
 * nothing moves. A control taller than the body keeps its top in view. A
 * layer opened from the body (portaled elsewhere) is not the body's to move.
 */
export function keepFocusRingInView(event: React.FocusEvent<HTMLElement>) {
  const body = event.currentTarget
  const control = event.target
  // React's focus event also bubbles from a portal (a Popover, a Select, a
  // calendar or a Dialog opened from the body): only what is inside the body
  // scrolls it.
  if (control === body || !body.contains(control)) return
  const view = body.ownerDocument.defaultView
  view?.requestAnimationFrame(() => {
    if (body.ownerDocument.activeElement !== control) return
    const room = Number.parseFloat(view.getComputedStyle(body).scrollPaddingTop) || 0
    const port = body.getBoundingClientRect()
    const box = control.getBoundingClientRect()
    const above = box.top - (port.top + room)
    const below = box.bottom - (port.bottom - room)
    if (above < 0) body.scrollTop += above
    else if (below > 0) body.scrollTop += Math.min(below, above)
  })
}
