"use client"

import { Check, ChevronLeft, ChevronRight, CircleAlert, TriangleAlert } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"
import { useHoverOrKeyboardTooltip } from "../overlays/_internal/tooltip-open"
import { Tooltip } from "../overlays/tooltip"
import { useLibraryLabels } from "../primitives/_internal/library-labels"
import { IconButton } from "../primitives/icon-button"

export interface StepperStep {
  /**
   * Stable identity of the step. Give one when steps come and go at runtime
   * (a "Cônjuge" step that appears for married buyers): the other steps keep
   * their content instead of shifting by position.
   */
  id?: string
  label: string
  description?: React.ReactNode
  /** Appends "Opcional" after the label. */
  optional?: boolean
  disabled?: boolean
  /** Overrides the progress colours: an error or a warning on this step. */
  status?: "error" | "warning"
  /** Vertical only: content shown under the active step (e.g. its form fields). */
  content?: React.ReactNode
}

export interface StepperLabels {
  /** Accessible name of the list of steps. */
  label: string
  optional: string
  completed: string
  current: string
  error: string
  warning: string
  stepOf: (step: number, total: number) => string
  previousStep: string
  nextStep: string
}

export const defaultStepperLabels: StepperLabels = {
  label: "Progresso",
  optional: "Opcional",
  completed: "concluída",
  current: "etapa atual",
  error: "com erro",
  warning: "com alerta",
  stepOf: (step, total) => `Etapa ${step} de ${total}`,
  previousStep: "Etapa anterior",
  nextStep: "Próxima etapa",
}

export interface StepperProps {
  steps: StepperStep[]
  /**
   * Zero-based index of the current step. Steps before it are completed;
   * `steps.length` marks every step as completed.
   */
  activeStep: number
  /** Enables non-linear navigation: every enabled step becomes a button. */
  onStepClick?: (index: number) => void
  /**
   * With `onStepClick`, which steps can be chosen. The usual wizard lets you
   * go back but not skip ahead: `isStepClickable={(i) => i < activeStep}`.
   * The other steps are shown as they are, not dimmed like `disabled` ones.
   * @default every step that is not `disabled`
   */
  isStepClickable?: (index: number) => boolean
  /** @default "horizontal" */
  orientation?: "horizontal" | "vertical"
  /**
   * Vertical only: keep every step's `content` in the DOM, hidden while it is
   * not the current step, so uncontrolled fields keep what was typed when
   * the user goes back.
   * @default false
   */
  keepMounted?: boolean
  labels?: Partial<StepperLabels>
}

type StepState = "completed" | "current" | "upcoming"

function stateOf(index: number, activeStep: number): StepState {
  if (index < activeStep) return "completed"
  if (index === activeStep) return "current"
  return "upcoming"
}

// The horizontal list needs ~8rem per step; below that the container shows the
// compact summary instead. Static class strings so Tailwind can see them.
const COLLAPSE_AT: Record<number, { list: string; compact: string }> = {
  2: { list: "@xs:flex", compact: "@xs:hidden" },
  3: { list: "@sm:flex", compact: "@sm:hidden" },
  4: { list: "@lg:flex", compact: "@lg:hidden" },
  5: { list: "@2xl:flex", compact: "@2xl:hidden" },
  6: { list: "@3xl:flex", compact: "@3xl:hidden" },
  7: { list: "@4xl:flex", compact: "@4xl:hidden" },
  8: { list: "@5xl:flex", compact: "@5xl:hidden" },
  9: { list: "@6xl:flex", compact: "@6xl:hidden" },
  10: { list: "@7xl:flex", compact: "@7xl:hidden" },
  11: { list: "@min-[88rem]:flex", compact: "@min-[88rem]:hidden" },
}
// Past 12 steps the list stops growing: a 96rem row is wider than most screens.
const COLLAPSE_AT_MANY = { list: "@min-[96rem]:flex", compact: "@min-[96rem]:hidden" }

function collapseClasses(count: number) {
  if (count <= 1) return { list: "flex", compact: "hidden" }
  return COLLAPSE_AT[count] ?? COLLAPSE_AT_MANY
}

function Indicator({
  step,
  state,
  number,
}: { step: StepperStep; state: StepState; number: number }) {
  let content: React.ReactNode = number
  if (step.status === "error") content = <CircleAlert className="size-4" />
  else if (step.status === "warning") content = <TriangleAlert className="size-4" />
  else if (state === "completed") content = <Check className="size-4" />

  return (
    <span
      aria-hidden="true"
      data-slot="stepper-indicator"
      data-state={step.status ?? state}
      className={cn(
        "relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full border text-sm font-medium tabular-nums transition-colors",
        step.status === "error" && "border-destructive bg-destructive text-destructive-foreground",
        step.status === "warning" && "border-warning bg-warning text-warning-foreground",
        !step.status &&
          state === "completed" &&
          "border-primary bg-primary text-primary-foreground",
        !step.status && state === "current" && "border-2 border-primary bg-card text-foreground",
        !step.status &&
          state === "upcoming" &&
          "border-border-strong bg-card text-muted-foreground",
      )}
    >
      {content}
    </span>
  )
}

function StatusText({
  step,
  state,
  labels,
  withStatus = true,
}: {
  step: StepperStep
  state: StepState
  labels: StepperLabels
  /** `false` when the error or warning is already written out next to it. */
  withStatus?: boolean
}) {
  const parts: string[] = []
  if (state === "completed") parts.push(labels.completed)
  if (state === "current") parts.push(labels.current)
  if (withStatus && step.status === "error") parts.push(labels.error)
  if (withStatus && step.status === "warning") parts.push(labels.warning)
  if (parts.length === 0) return null
  return <span className="sr-only">{`, ${parts.join(", ")}`}</span>
}

function StepperLabel({
  step,
  state,
  labels,
  inButton = false,
}: {
  step: StepperStep
  state: StepState
  labels: StepperLabels
  /**
   * Inside the step's button: the label cannot be a tab stop of its own (a
   * button holds no focusable content), so the button's keyboard focus opens
   * the tooltip of a cut label.
   */
  inButton?: boolean
}) {
  const ref = React.useRef<HTMLSpanElement | null>(null)
  const [truncated, setTruncated] = React.useState(false)
  const [tipOpen, handleTipOpenChange] = useHoverOrKeyboardTooltip(ref)
  const measure = () => {
    const el = ref.current
    if (el) setTruncated(el.scrollWidth > el.clientWidth)
  }

  // Measure on mount and when the label box changes: the keyboard has to
  // reach the full text too, not only the pointer.
  React.useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setTruncated(el.scrollWidth > el.clientWidth)
    update()
    if (typeof ResizeObserver === "undefined") return
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const latestOpenChange = React.useRef(handleTipOpenChange)
  latestOpenChange.current = handleTipOpenChange
  React.useEffect(() => {
    const button = inButton ? ref.current?.closest("button") : null
    if (!button) return
    const show = () => {
      if (button.matches(":focus-visible")) latestOpenChange.current(true)
    }
    const hide = () => latestOpenChange.current(false)
    button.addEventListener("focus", show)
    button.addEventListener("blur", hide)
    return () => {
      button.removeEventListener("focus", show)
      button.removeEventListener("blur", hide)
    }
  }, [inButton])

  // A label cut by the ellipsis shows its full text in the library's Tooltip,
  // never in the browser's native `title`.
  return (
    <Tooltip
      content={step.label}
      open={truncated && tipOpen}
      onOpenChange={(next) => {
        if (next) measure()
        handleTipOpenChange(next)
      }}
    >
      <span
        ref={ref}
        data-slot="stepper-label"
        onPointerEnter={measure}
        // Only a truncated label needs a tab stop; the full text stays in the
        // DOM for screen readers either way. Inside the step's button, the
        // button is the tab stop.
        tabIndex={truncated && !inButton ? 0 : undefined}
        className={cn(
          "max-w-full truncate text-sm font-medium",
          truncated && !inButton && "cursor-help focus-visible:focus-outline",
          state === "upcoming" && !step.status ? "text-muted-foreground" : "text-foreground",
        )}
      >
        {step.label}
        <StatusText step={step} state={state} labels={labels} />
      </span>
    </Tooltip>
  )
}

/**
 * Numbered sequence of steps for multi-step flows (cadastro, proposta,
 * checkout). Shows where the user is, what is done and what is left.
 *
 * Data-driven: describe the steps in `steps` and set `activeStep`. With
 * `onStepClick`, steps become buttons (non-linear navigation). Horizontal
 * steppers collapse to a compact "Etapa 2 de 5 · Endereço" summary when the
 * container is too narrow.
 */
function Stepper({
  steps,
  activeStep,
  onStepClick,
  isStepClickable,
  orientation = "horizontal",
  keepMounted = false,
  labels,
}: StepperProps) {
  const l: StepperLabels = { ...defaultStepperLabels, ...useLibraryLabels("stepper"), ...labels }
  const total = steps.length
  const vertical = orientation === "vertical"
  /** Rendered as a button (a disabled step is a disabled button). */
  const isButton = (index: number) =>
    onStepClick !== undefined && (isStepClickable?.(index) ?? true)
  /** Can be chosen right now. */
  const canChoose = (index: number) => isButton(index) && !steps[index]?.disabled

  const renderStepBody = (step: StepperStep, index: number, state: StepState) => {
    const inButton = Boolean(onStepClick) && isButton(index)
    const textAlign = vertical ? "items-start text-left" : "items-center text-center"
    const text = (
      <span
        className={cn(
          "flex min-w-0 flex-col gap-0.5",
          textAlign,
          vertical ? "pt-1" : "w-full px-1",
        )}
      >
        <StepperLabel step={step} state={state} labels={l} inButton={inButton} />
        {step.optional ? <span className="text-xs text-muted-foreground">{l.optional}</span> : null}
        {step.description ? (
          <span className="text-xs text-muted-foreground">{step.description}</span>
        ) : null}
      </span>
    )
    const layout = vertical ? "flex items-start gap-3" : "flex flex-col items-center gap-2"
    const inner = (
      <>
        <Indicator step={step} state={state} number={index + 1} />
        {text}
      </>
    )

    if (!onStepClick || !isButton(index)) {
      return (
        <div
          className={cn(
            layout,
            "min-w-0",
            // Same box as the buttons beside it, so indicators and connectors line up.
            onStepClick && (vertical ? "-m-1 w-[calc(100%+0.5rem)] p-1" : "w-full p-1"),
            step.disabled && "opacity-50",
          )}
        >
          {inner}
        </div>
      )
    }
    return (
      <button
        type="button"
        data-slot="stepper-step-button"
        disabled={step.disabled}
        aria-current={state === "current" ? "step" : undefined}
        onClick={() => onStepClick?.(index)}
        className={cn(
          layout,
          "min-w-0 cursor-pointer rounded-element p-1 transition-colors state-layer",
          "focus-visible:focus-outline",
          "disabled:cursor-default disabled:opacity-50",
          vertical ? "-m-1 w-[calc(100%+0.5rem)]" : "w-full",
        )}
      >
        {inner}
      </button>
    )
  }

  const items = steps.map((step, index) => {
    const state = stateOf(index, activeStep)
    // The segment leading into a step is "done" once that step is reached.
    const reached = index <= activeStep
    return (
      <li
        // Without an id a step is its position.
        key={step.id ?? index}
        data-slot="stepper-step"
        data-state={state}
        aria-current={!isButton(index) && state === "current" ? "step" : undefined}
        className={cn("relative min-w-0", vertical ? "flex flex-col pb-6 last:pb-0" : "flex-1")}
      >
        {index > 0 && !vertical ? (
          <span
            aria-hidden="true"
            data-slot="stepper-connector"
            className={cn(
              "absolute top-4 right-[calc(50%+1.25rem)] left-[calc(-50%+1.25rem)] h-px",
              reached ? "bg-primary" : "bg-border",
              onStepClick && "top-5",
            )}
          />
        ) : null}
        {vertical && index < total - 1 ? (
          <span
            aria-hidden="true"
            data-slot="stepper-connector"
            className={cn(
              "absolute top-10 bottom-1 left-4 w-px -translate-x-1/2",
              index < activeStep ? "bg-primary" : "bg-border",
              onStepClick && "left-4",
            )}
          />
        ) : null}
        {renderStepBody(step, index, state)}
        {vertical && step.content && (state === "current" || keepMounted) ? (
          <div data-slot="stepper-content" hidden={state !== "current"} className="mt-3 pl-11">
            {step.content}
          </div>
        ) : null}
      </li>
    )
  })

  if (vertical) {
    return (
      <ol
        aria-label={l.label}
        data-slot="stepper"
        data-orientation="vertical"
        className="flex flex-col"
      >
        {items}
      </ol>
    )
  }

  const collapse = collapseClasses(total)
  const currentIndex = Math.min(Math.max(activeStep, 0), Math.max(total - 1, 0))
  const currentStep = steps[currentIndex]
  const currentState = stateOf(currentIndex, activeStep)

  const nearestEnabled = (from: number, direction: 1 | -1) => {
    for (let i = from + direction; i >= 0 && i < total; i += direction) {
      if (canChoose(i)) return i
    }
    return null
  }
  const previous = nearestEnabled(currentIndex, -1)
  const next = nearestEnabled(currentIndex, 1)

  return (
    <div data-slot="stepper" data-orientation="horizontal" className="@container w-full">
      <ol aria-label={l.label} className={cn("hidden w-full items-start", collapse.list)}>
        {items}
      </ol>
      {currentStep ? (
        // biome-ignore lint/a11y/useSemanticElements: a <fieldset> needs a <legend> and form semantics; this is a labelled summary, not a form group.
        <div
          role="group"
          aria-label={l.label}
          data-slot="stepper-compact"
          className={cn("flex flex-col gap-2", collapse.compact)}
        >
          <div className="flex items-center gap-2">
            {onStepClick ? (
              <IconButton
                icon={<ChevronLeft />}
                label={l.previousStep}
                size="sm"
                variant="outline"
                disabled={previous === null}
                onClick={() => previous !== null && onStepClick(previous)}
              />
            ) : null}
            <p className="min-w-0 flex-1 truncate text-sm">
              <span className="text-muted-foreground">{l.stepOf(currentIndex + 1, total)}</span>
              <span aria-hidden="true" className="text-muted-foreground">
                {" · "}
              </span>
              <span className="sr-only">: </span>
              <span className="font-medium text-foreground">{currentStep.label}</span>
              <StatusText step={currentStep} state={currentState} labels={l} withStatus={false} />
            </p>
            {onStepClick ? (
              <IconButton
                icon={<ChevronRight />}
                label={l.nextStep}
                size="sm"
                variant="outline"
                disabled={next === null}
                onClick={() => next !== null && onStepClick(next)}
              />
            ) : null}
          </div>
          {currentStep.status ? (
            // Written out with an icon: on a phone the coloured track alone
            // would be the only sign of an error (WCAG 1.4.1).
            <p
              data-slot="stepper-compact-status"
              data-status={currentStep.status}
              className={cn(
                "flex items-start gap-1.5 text-xs",
                currentStep.status === "error" ? "text-destructive-text" : "text-foreground",
              )}
            >
              {currentStep.status === "error" ? (
                <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <TriangleAlert
                  className="mt-px size-3.5 shrink-0 text-warning"
                  aria-hidden="true"
                />
              )}
              <span className="min-w-0 first-letter:uppercase">
                <span>{currentStep.status === "error" ? l.error : l.warning}</span>
                {currentStep.description ? (
                  <>
                    {": "}
                    <span>{currentStep.description}</span>
                  </>
                ) : null}
              </span>
            </p>
          ) : currentStep.description ? (
            <p data-slot="stepper-compact-description" className="text-xs text-muted-foreground">
              {currentStep.description}
            </p>
          ) : null}
          <div aria-hidden="true" className="flex gap-1">
            {steps.map((step, index) => (
              <span
                // biome-ignore lint/suspicious/noArrayIndexKey: steps are positional by nature
                key={index}
                data-slot="stepper-track-segment"
                className={cn(
                  "h-1 flex-1 rounded-inner",
                  step.status === "error"
                    ? "bg-destructive"
                    : step.status === "warning"
                      ? "bg-warning"
                      : index <= activeStep
                        ? "bg-primary"
                        : "bg-muted",
                )}
              />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

Stepper.displayName = "Stepper"

export { Stepper }
