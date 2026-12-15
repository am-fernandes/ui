"use client"

import * as TooltipPrimitive from "@radix-ui/react-tooltip"
import * as React from "react"

import { cn } from "@/lib/utils"
import { isInDarkPart } from "./_internal/layer-theme"
import { clipsLayers } from "./_internal/overlay-container"
import {
  TOOLTIP_DELAY,
  TOOLTIP_SIDE_OFFSET,
  tooltipContentClass,
} from "./_internal/tooltip-content"
import { matchesSafely } from "./_internal/tooltip-open"

/**
 * Where the browser uses `title` for something else, it stays native: a
 * field's title goes into its validation message; an iframe's, object's or
 * embed's names the embedded page; an option is drawn by the native list.
 */
const KEEP_NATIVE = "input, select, textarea, iframe, object, embed, option, optgroup"

/** On an element or an ancestor, keeps the browser's tooltip. */
const OPT_OUT = "[data-native-title]"

/** The content element of our modals: a tooltip opened inside one is rendered there. */
const MODAL_CONTENT =
  '[data-slot="dialog-content"], [data-slot="alert-dialog-content"], [data-slot="sheet-content"]'

/** Opened within this long (ms) of the last one closing, a tooltip opens at once. */
const SKIP_DELAY = 300

/** Time (ms) to move the pointer from the element onto its tooltip. */
const LEAVE_GRACE = 150

/** Delay (ms) before dropping closed tip state so exit animation finishes without leaking DOM refs. */
const CLEANUP_DELAY = 250

/** The element whose title the browser would show for `node`, when it is one we replace. */
function titledElement(node: EventTarget | null, active: HTMLElement | undefined) {
  if (!(node instanceof Element)) return null
  let element = node.closest("[title]")
  // On an SVG element the `title` attribute shows nothing: the browser looks
  // further up, at the HTML around it.
  while (element && !(element instanceof HTMLElement)) {
    element = element.parentElement?.closest("[title]") ?? null
  }
  if (!element) return null
  // The active element's title is blank while the pointer is on it.
  if (element === active) return element
  // An empty title hides the ones around it, in the browser too.
  if (!element.title.trim()) return null
  if (element.matches(KEEP_NATIVE) || element.closest(OPT_OUT)) return null
  return element
}

/** The text assistive technology reads inside the element (none under `aria-hidden`, svg, style or script). */
function readableText(element: HTMLElement) {
  let text = ""
  const walker = element.ownerDocument.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const ignored = node.parentElement?.closest('[aria-hidden="true"], svg, style, script')
    if (ignored && element.contains(ignored)) continue
    text += node.nodeValue
  }
  return text.trim()
}

/** The element is named by something else, so its title was its description. */
function hasOwnName(element: HTMLElement) {
  if (element.getAttribute("aria-label")?.trim() || element.hasAttribute("aria-labelledby")) {
    return true
  }
  if (element instanceof HTMLImageElement) return element.alt.trim() !== ""
  return (
    readableText(element) !== "" ||
    element.querySelector(
      'img[alt]:not([alt=""]), [role="img"][aria-label]:not([aria-label=""]), svg[aria-label]:not([aria-label=""])',
    ) !== null
  )
}

/** Inside a modal, the tooltip is rendered in it (see `OverlayContainerProvider`). */
function modalContainer(element: Element) {
  const modal = element.closest<HTMLElement>(MODAL_CONTENT)
  return modal && !clipsLayers(modal) ? modal : undefined
}

interface Active {
  element: HTMLElement
  /** What opened it: the pointer resting on the element, or keyboard focus. */
  via: "pointer" | "focus"
  text: string
  /**
   * The title is blank (`title=""`), so the browser shows nothing. Only under
   * the pointer: the browser never shows a title on focus.
   */
  blanked: boolean
  /** The name or description the title gave, kept on another attribute while it is blank. */
  stand: { name: string; value: string; previous: string | null } | null
  observer: MutationObserver
  /**
   * Watches the document while the title is active: the element taken out
   * of it (its row deleted, its dialog closed) closes the tooltip. Chromium
   * fires focusout then; Firefox and WebKit fire nothing.
   */
  removal: MutationObserver
}

interface TitleView {
  open: (element: HTMLElement, text: string) => void
  update: (text: string) => void
  /** The element moved (its container scrolled): the tooltip follows it. */
  move: (element: HTMLElement) => void
  close: () => void
  contains: (node: Node) => boolean
  delay: () => number
}

/** Watches the document for elements with `title` and drives one tooltip for them. */
function watchTitles(doc: Document, view: TitleView) {
  const win = doc.defaultView ?? window
  let active: Active | null = null
  let open = false
  let closedAt = Number.NEGATIVE_INFINITY
  let openTimer: number | undefined
  let leaveTimer: number | undefined
  let blankTimer: number | undefined

  function show() {
    openTimer = undefined
    if (!active?.text.trim() || !active.element.isConnected) return
    open = true
    view.open(active.element, active.text)
  }

  function hide() {
    win.clearTimeout(openTimer)
    openTimer = undefined
    if (!open) return
    open = false
    closedAt = Date.now()
    view.close()
  }

  // The title named the element (an icon button) or described it: while it
  // is blank, the same text stays on `aria-label` or `aria-description`.
  function stand(entry: Active) {
    const { element, text } = entry
    let name: string | null = null
    if (!hasOwnName(element)) name = "aria-label"
    else if (
      !element.hasAttribute("aria-describedby") &&
      !element.getAttribute("aria-description")?.trim() &&
      readableText(element) !== text.trim()
    ) {
      name = "aria-description"
    }
    if (!name) return
    entry.stand = { name, value: text, previous: element.getAttribute(name) }
    element.setAttribute(name, text)
  }

  function unstand(entry: Active) {
    const kept = entry.stand
    entry.stand = null
    // Only what is still ours: the app may have set its own meanwhile.
    if (!kept || entry.element.getAttribute(kept.name) !== kept.value) return
    if (kept.previous === null) entry.element.removeAttribute(kept.name)
    else entry.element.setAttribute(kept.name, kept.previous)
  }

  function writeBlank(entry: Active) {
    entry.element.setAttribute("title", "")
    // Drain our own mutation record so an app explicitly writing `title=""`
    // later is still detected and never overwritten with the stale text.
    entry.observer.takeRecords()
  }

  function blank(entry: Active) {
    entry.blanked = true
    writeBlank(entry)
    stand(entry)
  }

  /**
   * Blanks the title once the event is over, not while it is still going:
   * the app's own `onPointerOver`, another library and a test reading the
   * title on hover still see it. The browser waits far longer (~0.5s)
   * before showing its own, so it never gets the chance.
   */
  function blankSoon(entry: Active) {
    win.clearTimeout(blankTimer)
    blankTimer = win.setTimeout(() => {
      blankTimer = undefined
      if (active === entry && entry.via === "pointer" && !entry.blanked && entry.text.trim()) {
        blank(entry)
      }
    }, 0)
  }

  function release(entry: Active) {
    entry.observer.disconnect()
    entry.removal.disconnect()
    if (entry.blanked && entry.element.getAttribute("title") === "") {
      entry.element.setAttribute("title", entry.text)
    }
    entry.blanked = false
    unstand(entry)
  }

  function deactivate() {
    win.clearTimeout(leaveTimer)
    leaveTimer = undefined
    win.clearTimeout(blankTimer)
    blankTimer = undefined
    hide()
    if (active) release(active)
    active = null
  }

  function onTitleChange(entry: Active) {
    if (entry !== active) return
    const value = entry.element.getAttribute("title")
    if (!value?.trim()) {
      // The app removed or emptied the title: nothing to show, nothing to put back.
      entry.blanked = false
      unstand(entry)
      entry.text = ""
      hide()
      return
    }
    entry.text = value
    if (entry.blanked) {
      writeBlank(entry)
      unstand(entry)
      stand(entry)
    }
    if (open) view.update(value)
  }

  function activate(element: HTMLElement, via: Active["via"]) {
    deactivate()
    const entry: Active = {
      element,
      via,
      text: element.title,
      blanked: false,
      stand: null,
      observer: new MutationObserver(() => onTitleChange(entry)),
      removal: new MutationObserver(() => {
        if (active === entry && !element.isConnected) deactivate()
      }),
    }
    entry.observer.observe(element, { attributes: true, attributeFilter: ["title"] })
    entry.removal.observe(doc, { childList: true, subtree: true })
    active = entry
    if (via === "pointer") blankSoon(entry)
    if (via === "focus" || Date.now() - closedAt < SKIP_DELAY) show()
    else openTimer = win.setTimeout(show, view.delay())
  }

  function leaveSoon() {
    leaveTimer ??= win.setTimeout(deactivate, LEAVE_GRACE)
  }

  function stay() {
    win.clearTimeout(leaveTimer)
    leaveTimer = undefined
  }

  function onPointerOver(event: PointerEvent) {
    // Touch shows no tooltip, the browser's included.
    if (event.pointerType === "touch") return
    const target = event.target
    if (target instanceof Node && view.contains(target)) {
      stay()
      return
    }
    const element = titledElement(target, active?.element)
    if (element && active && element === active.element) {
      stay()
      // Focused first, now under the pointer too: the browser would show it.
      active.via = "pointer"
      if (!active.blanked && active.text.trim()) blankSoon(active)
      return
    }
    if (element) activate(element, "pointer")
    else if (active?.via === "pointer") leaveSoon()
  }

  function onPointerOut(event: PointerEvent) {
    // Out of the window: no pointerover follows.
    if (event.relatedTarget === null && active?.via === "pointer") leaveSoon()
  }

  function onFocusIn(event: FocusEvent) {
    const target = event.target
    if (!(target instanceof HTMLElement)) return
    // Its title is blank while under the pointer: the active one is checked first.
    const current = target === active?.element
    if (!current && titledElement(target, undefined) !== target) return
    // Not on focus placed by code or by a click.
    if (!matchesSafely(target, ":focus-visible")) return
    if (!current) activate(target, "focus")
    // Under the pointer and still waiting: the keyboard does not wait.
    else if (openTimer !== undefined) {
      win.clearTimeout(openTimer)
      show()
    }
  }

  function onFocusOut(event: FocusEvent) {
    if (active?.via === "focus" && event.target === active.element) deactivate()
  }

  // A press hides it, as in the browser. If the click removes the element from
  // the DOM (delete button, navigation), release it right away instead of
  // retaining a detached node and its observer.
  const onPress = () => {
    hide()
    queueMicrotask(() => {
      if (active && !active.element.isConnected) deactivate()
    })
  }
  // A scroll that moves the element (its page or a container around it)
  // takes it away from the pointer: as in the browser, the tooltip goes and
  // the title comes back. Opened by the keyboard, it follows the element
  // instead: focusing it is often what scrolled it into view. A scroll
  // elsewhere (a log, a carousel) leaves it alone.
  const onScroll = (event: Event) => {
    if (!active) return
    const target = event.target
    const movesElement =
      target === doc ||
      target === win ||
      (target instanceof Node && target.contains(active.element))
    if (!movesElement) return
    if (active.via === "focus") {
      if (open) view.move(active.element)
      return
    }
    deactivate()
  }
  const onResize = () => {
    if (active) deactivate()
  }

  doc.addEventListener("pointerover", onPointerOver, true)
  doc.addEventListener("pointerout", onPointerOut, true)
  doc.addEventListener("pointerdown", onPress, true)
  doc.addEventListener("focusin", onFocusIn, true)
  doc.addEventListener("focusout", onFocusOut, true)
  win.addEventListener("scroll", onScroll, { capture: true, passive: true })
  win.addEventListener("resize", onResize)

  return {
    /** The tooltip was dismissed (Escape): hidden until the element is left. */
    dismiss: hide,
    destroy() {
      deactivate()
      doc.removeEventListener("pointerover", onPointerOver, true)
      doc.removeEventListener("pointerout", onPointerOut, true)
      doc.removeEventListener("pointerdown", onPress, true)
      doc.removeEventListener("focusin", onFocusIn, true)
      doc.removeEventListener("focusout", onFocusOut, true)
      win.removeEventListener("scroll", onScroll, { capture: true })
      win.removeEventListener("resize", onResize)
    },
  }
}

interface Tip {
  text: string
  rect: { left: number; top: number; width: number; height: number }
  container: HTMLElement | undefined
  dark: boolean
}

/**
 * Mounted instances, oldest first. Only the first one watches the document
 * (two would show two tooltips for each title); when it unmounts, the next
 * one takes over, so a nested `UIProvider` that comes and goes never leaves
 * the page without one.
 */
interface Instance {
  start: () => () => void
  stop: (() => void) | undefined
}
const instances: Instance[] = []

function claimInstance(instance: Instance) {
  instances.push(instance)
  if (instances.length === 1) {
    instance.stop = instance.start()
  } else if (process.env.NODE_ENV !== "production") {
    console.warn("[TitleTooltips] is already mounted: mount it once, at the root of the app.")
  }
}

function releaseInstance(instance: Instance) {
  const index = instances.indexOf(instance)
  if (index === -1) return
  instances.splice(index, 1)
  if (!instance.stop) return
  instance.stop()
  instance.stop = undefined
  const next = instances[0]
  if (next && !next.stop) next.stop = next.start()
}

/**
 * Shows the `title` of any element in the lib's tooltip instead of the
 * browser's: the same look, wait and placement as `Tooltip`. Mount it once,
 * at the root, next to `<Toaster />` (or use `<UIProvider>`). The app keeps
 * writing `title="…"`. The wait before opening is the library's (200ms, as
 * `Tooltip`); right after a tooltip closes, the next one opens at once, and
 * keyboard focus opens it at once.
 *
 * - Under the pointer the title is blank (`title=""`), so the browser shows
 *   nothing; its text stays on `aria-label` (when it was the element's only
 *   name, as on an icon button) or `aria-description`, and the title comes
 *   back when the pointer leaves.
 * - On keyboard focus the tooltip opens too, which the browser's never does.
 * - Fields (`input`, `select`, `textarea`), `iframe`, `object`, `embed` and
 *   `option` keep the native title: the browser uses it for something else.
 *   `data-native-title` on an element or an ancestor keeps it too.
 * - Touch shows nothing, as in the browser: what matters cannot live only in
 *   a tooltip.
 */
function TitleTooltips() {
  const [tip, setTip] = React.useState<Tip | null>(null)
  const [open, setOpen] = React.useState(false)
  const contentRef = React.useRef<HTMLDivElement | null>(null)
  const watcherRef = React.useRef<ReturnType<typeof watchTitles> | null>(null)
  const cleanupTimerRef = React.useRef<number | undefined>(undefined)

  React.useEffect(() => {
    const start = () => {
      const watcher = watchTitles(document, {
        open: (element, text) => {
          window.clearTimeout(cleanupTimerRef.current)
          cleanupTimerRef.current = undefined
          const { left, top, width, height } = element.getBoundingClientRect()
          setTip({
            text,
            rect: { left, top, width, height },
            container: modalContainer(element),
            dark: isInDarkPart(element),
          })
          setOpen(true)
        },
        update: (text) => setTip((current) => (current ? { ...current, text } : current)),
        move: (element) => {
          const { left, top, width, height } = element.getBoundingClientRect()
          setTip((current) =>
            current ? { ...current, rect: { left, top, width, height } } : current,
          )
        },
        close: () => {
          setOpen(false)
          window.clearTimeout(cleanupTimerRef.current)
          // Drop the closed tip (and any modal container ref) after exit animation.
          cleanupTimerRef.current = window.setTimeout(() => {
            cleanupTimerRef.current = undefined
            setTip(null)
          }, CLEANUP_DELAY)
        },
        contains: (node) => contentRef.current?.contains(node) ?? false,
        delay: () => TOOLTIP_DELAY,
      })
      watcherRef.current = watcher
      return () => {
        // Destroy first: closing an open tip starts the cleanup timer, which
        // must not outlive the component.
        watcher.destroy()
        watcherRef.current = null
        window.clearTimeout(cleanupTimerRef.current)
        cleanupTimerRef.current = undefined
      }
    }
    const instance: Instance = { start, stop: undefined }
    claimInstance(instance)
    return () => releaseInstance(instance)
  }, [])

  if (!tip) return null
  const container = tip.container?.isConnected ? tip.container : undefined
  return (
    <TooltipPrimitive.Provider delayDuration={0}>
      {/* Only Escape closes it from here. Radix would also close it on any
          scroll around the anchor, keyboard-opened ones included; when to
          close on a scroll is the watcher's call. */}
      <TooltipPrimitive.Root open={open}>
        <TooltipPrimitive.Trigger asChild>
          {/* Stands where the element is: the tooltip is placed from it. */}
          <span
            aria-hidden="true"
            data-slot="title-tooltip-anchor"
            className="pointer-events-none fixed"
            style={tip.rect}
          />
        </TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal container={container}>
          <TooltipPrimitive.Content
            ref={contentRef}
            data-slot="tooltip-content"
            sideOffset={TOOLTIP_SIDE_OFFSET}
            onEscapeKeyDown={() => watcherRef.current?.dismiss()}
            // A title keeps its line breaks, as in the browser.
            className={cn(tooltipContentClass, "whitespace-pre-line", tip.dark && "dark")}
          >
            {tip.text}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  )
}

TitleTooltips.displayName = "TitleTooltips"

export { TitleTooltips }
