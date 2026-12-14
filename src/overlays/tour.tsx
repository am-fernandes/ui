"use client"

import * as PopoverPrimitive from "@radix-ui/react-popover"
import { X } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"
import { mergeLabels, useLibraryLabels } from "../primitives/_internal/library-labels"
import { omitStyleProps } from "../primitives/_internal/strip-style-props"
import { Button } from "../primitives/button"
import { Checkbox } from "../primitives/checkbox"
import { IconButton } from "../primitives/icon-button"
import { motionPopover } from "./_internal/animations"
import type { OverlayContentProps } from "./_internal/content-props"
import { isInDarkPart } from "./_internal/layer-theme"

export type TourTarget = React.RefObject<HTMLElement | null> | string | (() => HTMLElement | null)

export interface TourStep {
  /** Element to point at: a ref, a CSS selector, or a function returning the element. */
  target: TourTarget
  title: React.ReactNode
  content?: React.ReactNode
  /** Side of the target the callout sits on. @default "bottom" */
  side?: "top" | "right" | "bottom" | "left"
  /** Alignment of the callout along that side. @default "start" */
  align?: "start" | "center" | "end"
}

/** `"completed"`: "Concluir" on the last step. `"dismissed"`: the X button or Escape. */
export type TourCloseReason = "completed" | "dismissed"

export interface TourLabels {
  previous: string
  next: string
  finish: string
  close: string
  dontShowAgain: string
  progress: (current: number, total: number) => string
}

export const defaultTourLabels: TourLabels = {
  previous: "Voltar",
  next: "Próximo",
  finish: "Concluir",
  close: "Fechar tour",
  dontShowAgain: "Não mostrar novamente",
  progress: (current, total) => `${current} de ${total}`,
}

export interface TourProps {
  steps: TourStep[]
  /** Whether the tour is running. Start it when it makes sense for the user. */
  open: boolean
  /**
   * Called when the tour ends. Persist completion here (e.g. localStorage) so
   * the user doesn't see the same tour on every visit.
   */
  onClose?: (reason: TourCloseReason, dontShowAgain: boolean) => void
  /** Controlled step index (0-based). */
  step?: number
  /** Step shown when the tour opens, uncontrolled. @default 0 */
  defaultStep?: number
  onStepChange?: (index: number) => void
  /** Dim the page around the target. @default true */
  spotlight?: boolean
  /** Show "2 de 5" in each step. @default true */
  showProgress?: boolean
  hideCloseButton?: boolean
  withDontShowAgain?: boolean
  labels?: Partial<TourLabels>
  /** The content panel (`[data-slot="tour-step"]`). */
  ref?: React.Ref<HTMLDivElement>
  /**
   * Attributes for the content panel: `id`, `data-*`, `aria-*`, handlers.
   * The overlay's own props win over these.
   */
  contentProps?: OverlayContentProps
}

const SPOTLIGHT_PADDING = 4

function resolveTarget(target: TourTarget | undefined): HTMLElement | null {
  if (target == null) return null
  if (typeof target === "string") {
    try {
      return document.querySelector<HTMLElement>(target)
    } catch {
      return null
    }
  }
  if (typeof target === "function") return target()
  return target.current
}

const TABBABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

/** The target itself when it takes focus, or the first control inside it. */
function focusableIn(target: HTMLElement): HTMLElement | null {
  if (target.matches(TABBABLE)) return target
  return target.querySelector<HTMLElement>(TABBABLE)
}

function fallbackRect(): DOMRect {
  // No target on the page: show the callout near the top-centre of the viewport.
  return new DOMRect(window.innerWidth / 2, window.innerHeight / 3, 0, 0)
}

interface Box {
  top: number
  left: number
  width: number
  height: number
}

function sameBox(a: Box | null, b: Box) {
  return (
    a !== null &&
    a.top === b.top &&
    a.left === b.left &&
    a.width === b.width &&
    a.height === b.height
  )
}

/** Tracks the target's viewport rect while the tour is open. */
function useTargetBox(element: HTMLElement | null, active: boolean): Box | null {
  const [box, setBox] = React.useState<Box | null>(null)

  React.useLayoutEffect(() => {
    if (!active || !element) {
      setBox(null)
      return
    }
    let frame = 0
    const track = () => {
      const r = element.getBoundingClientRect()
      const next = { top: r.top, left: r.left, width: r.width, height: r.height }
      setBox((current) => (sameBox(current, next) ? current : next))
      frame = requestAnimationFrame(track)
    }
    track()
    return () => cancelAnimationFrame(frame)
  }, [element, active])

  return box
}

/**
 * Guided product tour (onboarding). Points a callout at one element of the
 * page per step, with "Voltar" / "Próximo" / "Concluir", an optional
 * spotlight around the target and "2 de 5" progress.
 *
 * Non-modal: the page stays usable, clicks outside don't end the tour,
 * Escape dismisses it, and so does the X unless `hideCloseButton` hides it.
 * Focus moves into the callout on each step and goes back to where it was
 * when the tour ends; Tab past the callout's controls goes to the target and
 * on through the page.
 *
 * Keep tours short and never put must-know information only in a tour.
 */
function Tour({
  steps,
  open,
  onClose,
  step,
  defaultStep = 0,
  onStepChange,
  spotlight = true,
  showProgress = true,
  hideCloseButton,
  withDontShowAgain,
  labels,
  ref,
  contentProps,
}: TourProps) {
  const l: TourLabels = mergeLabels(defaultTourLabels, useLibraryLabels("tour"), labels)
  const [internalStep, setInternalStep] = React.useState(defaultStep)
  const total = steps.length
  const rawIndex = step ?? internalStep
  const index = Math.min(Math.max(rawIndex, 0), Math.max(total - 1, 0))
  const current = steps[index]
  const isLast = index === total - 1

  const titleId = React.useId()
  const descriptionId = React.useId()
  const primaryRef = React.useRef<HTMLButtonElement>(null)
  const returnFocusRef = React.useRef<HTMLElement | null>(null)
  const titleRef = React.useRef<HTMLHeadingElement>(null)
  const descriptionRef = React.useRef<HTMLDivElement>(null)
  const [announcement, setAnnouncement] = React.useState("")
  const [dontShowAgain, setDontShowAgain] = React.useState(false)

  // An uncontrolled tour restarts from `defaultStep` every time it opens
  // (adjusted during render, so the old step never flashes).
  const [wasOpen, setWasOpen] = React.useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setInternalStep(defaultStep)
      setDontShowAgain(false)
    }
  }

  // Remember where focus was, to give it back when the tour ends. Layout
  // effects run before the callout's own (passive) auto-focus.
  React.useLayoutEffect(() => {
    if (open) returnFocusRef.current = document.activeElement as HTMLElement | null
  }, [open])

  // Resolve the target and bring it into view when a step activates — not on
  // every render (steps are usually an inline array).
  const stepsRef = React.useRef(steps)
  stepsRef.current = steps
  const [target, setTarget] = React.useState<HTMLElement | null>(null)
  React.useLayoutEffect(() => {
    if (!open) return
    const element = resolveTarget(stepsRef.current[index]?.target)
    setTarget(element)
    element?.scrollIntoView?.({ block: "nearest", inline: "nearest" })
  }, [open, index])

  const box = useTargetBox(target, open && spotlight)

  // Radix positions the callout against this "virtual" anchor, read live on
  // every frame, so it follows the target through scroll and layout changes.
  const targetRef = React.useRef(target)
  targetRef.current = target

  // The element in hand can go away while the step is open: React replaces
  // it with a new node (same selector), or it was not there yet when the
  // step opened (data still loading). Look again whenever the page changes
  // and the current one is gone or missing. A connected target is kept, so
  // the common case costs one `isConnected` per mutation.
  React.useEffect(() => {
    if (!open || typeof MutationObserver === "undefined") return
    const observer = new MutationObserver(() => {
      const current = targetRef.current
      if (current?.isConnected) return
      const next = resolveTarget(stepsRef.current[index]?.target)
      if (next === current) return
      targetRef.current = next
      setTarget(next)
      next?.scrollIntoView?.({ block: "nearest", inline: "nearest" })
    })
    observer.observe(document.body, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [open, index])
  const virtualRef = React.useRef({
    getBoundingClientRect: () => targetRef.current?.getBoundingClientRect() ?? fallbackRect(),
  })

  // Focus the primary action on every step change (the first one is handled
  // by onOpenAutoFocus) and announce the new step.
  const previousIndex = React.useRef<number | null>(null)
  React.useEffect(() => {
    if (!open) {
      previousIndex.current = null
      setAnnouncement("")
      return
    }
    const heading = titleRef.current
    if (heading && previousIndex.current !== null && previousIndex.current !== index) {
      primaryRef.current?.focus()
      // The content goes too: the focus stays on "Próximo", so nothing else
      // would read the new step's description.
      const title = heading.textContent?.trim() ?? ""
      const content = descriptionRef.current?.textContent?.trim()
      const text = content ? `${title}${/[.!?:]$/.test(title) ? "" : "."} ${content}` : title
      setAnnouncement(`${l.progress(index + 1, total)}: ${text}`)
    }
    previousIndex.current = index
  }, [open, index, total, l.progress])

  const goTo = (next: number) => {
    if (step === undefined) setInternalStep(next)
    onStepChange?.(next)
  }

  const close = (reason: TourCloseReason) => onClose?.(reason, isLast && dontShowAgain)

  if (!current) return null

  // A step that points at a dark part of the page is dark too (the callout
  // and the dimming are portaled into <body>).
  const theme = isInDarkPart(target) ? "dark" : undefined
  const side = target ? (current.side ?? "bottom") : "bottom"
  const align = target ? (current.align ?? "start") : "center"

  return (
    <>
      <PopoverPrimitive.Root
        open={open}
        onOpenChange={(next) => {
          if (!next) close("dismissed")
        }}
      >
        <PopoverPrimitive.Anchor virtualRef={virtualRef} />
        <PopoverPrimitive.Portal>
          <div>
            {open && spotlight && box ? (
              <div
                aria-hidden="true"
                data-slot="tour-spotlight"
                // The page is dimmed by a huge translucent outline. Forced
                // colours would make it opaque and hide the page: there it is
                // a ring of the system highlight around the target instead.
                className={cn(
                  "pointer-events-none fixed z-(--z-modal) rounded-element outline-[9999px] outline-solid outline-scrim-light forced-colors:outline-2 forced-colors:outline-[Highlight]",
                  theme,
                )}
                style={{
                  top: box.top - SPOTLIGHT_PADDING,
                  left: box.left - SPOTLIGHT_PADDING,
                  width: box.width + SPOTLIGHT_PADDING * 2,
                  height: box.height + SPOTLIGHT_PADDING * 2,
                }}
              />
            ) : null}
          </div>
        </PopoverPrimitive.Portal>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            {...omitStyleProps(contentProps ?? {})}
            ref={ref}
            data-slot="tour-step"
            data-step={index}
            aria-live="off"
            aria-labelledby={titleId}
            aria-describedby={current.content ? descriptionId : undefined}
            side={side}
            align={align}
            sideOffset={SPOTLIGHT_PADDING + 8}
            collisionPadding={8}
            updatePositionStrategy="always"
            // A tour ends on purpose (X, Escape, Concluir) — not because the
            // user clicked the very element the step points at.
            onInteractOutside={(event) => event.preventDefault()}
            // Non-modal for the keyboard too. Radix loops Tab inside the
            // callout; past its last control (or before its first) focus
            // goes to the target, the thing the step is about, and from
            // there on through the page. Without a focusable target the loop
            // stays. (Runs before Radix's own handler on the same element.)
            onKeyDown={(event) => {
              if (event.key !== "Tab" || event.altKey || event.ctrlKey || event.metaKey) return
              const controls = [...event.currentTarget.querySelectorAll<HTMLElement>(TABBABLE)]
              const edge = event.shiftKey ? controls[0] : controls[controls.length - 1]
              if (!edge || document.activeElement !== edge) return
              const destination = targetRef.current ? focusableIn(targetRef.current) : null
              if (!destination) return
              event.preventDefault()
              destination.focus()
            }}
            onOpenAutoFocus={(event) => {
              event.preventDefault()
              primaryRef.current?.focus()
            }}
            onCloseAutoFocus={(event) => {
              event.preventDefault()
              const previous = returnFocusRef.current
              returnFocusRef.current = null
              if (previous?.isConnected) previous.focus()
            }}
            // On the modal layer, not the popover one: the page stays usable,
            // and a Dialog opened from it (the target itself, often) renders
            // later in the DOM and goes over the callout instead of under.
            className={cn(
              "z-(--z-modal) w-80 max-w-[calc(100vw-16px)] rounded-container border border-border-strong bg-popover p-4 text-popover-foreground outline-none",
              motionPopover,
              "data-[state=open]:animate-in data-[state=closed]:animate-out",
              "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
              "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
              "origin-(--radix-popover-content-transform-origin)",
              theme,
            )}
          >
            <div className="flex items-start gap-2">
              <h2
                ref={titleRef}
                id={titleId}
                className="min-w-0 flex-1 pt-1 text-sm font-semibold text-foreground"
              >
                {current.title}
              </h2>
              {hideCloseButton ? null : (
                <span className="-mr-2 -mt-2">
                  <IconButton
                    icon={<X />}
                    label={l.close}
                    size="sm"
                    tooltip={false}
                    onClick={() => close("dismissed")}
                  />
                </span>
              )}
            </div>
            {current.content ? (
              <div
                ref={descriptionRef}
                id={descriptionId}
                className="mt-1 text-sm text-muted-foreground"
              >
                {current.content}
              </div>
            ) : null}
            {withDontShowAgain && isLast ? (
              <div className="mt-3">
                <Checkbox
                  label={l.dontShowAgain}
                  checked={dontShowAgain}
                  onCheckedChange={setDontShowAgain}
                />
              </div>
            ) : null}
            <div className="mt-4 flex items-center gap-2">
              {showProgress ? (
                <span
                  data-slot="tour-progress"
                  className="text-xs tabular-nums text-muted-foreground"
                >
                  {l.progress(index + 1, total)}
                </span>
              ) : null}
              <div className="ml-auto flex items-center gap-2">
                {index > 0 ? (
                  <Button variant="outline" onClick={() => goTo(index - 1)}>
                    {l.previous}
                  </Button>
                ) : null}
                <Button
                  ref={primaryRef}
                  onClick={() => (isLast ? close("completed") : goTo(index + 1))}
                >
                  {isLast ? l.finish : l.next}
                </Button>
              </div>
            </div>
            <output className="sr-only" data-slot="tour-announcer">
              {announcement}
            </output>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    </>
  )
}

Tour.displayName = "Tour"

export { Tour }
