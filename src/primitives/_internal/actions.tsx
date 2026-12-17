"use client"

import * as React from "react"

import { isModifiedClick } from "../../navigation/_internal/link-click"
import { Button } from "../button"
import { ButtonGroup, type ButtonGroupAlign, type ButtonGroupOrientation } from "../button-group"
import { isSafeLink } from "./safe-link"

/**
 * An action described as data: the library draws the button, picks its
 * variant and puts it in place. Give `onClick`, `href` (or both), or `form`
 * alone. A modal's Cancel action can omit all three.
 */
export type ActionSpec = {
  /** What it does, as a verb ("Salvar proposta", "Cancelar"). */
  label: string
  /** Icon before the label (a lucide-react element). */
  icon?: React.ReactNode
  /** Not available now. */
  disabled?: boolean
  /** Running, when the work is tracked outside (`formState.isSubmitting`). */
  loading?: boolean
} & (
  | {
      /**
       * What it does. Return a Promise (the request behind "Salvar") and the
       * button shows a spinner and ignores clicks until it settles. In a
       * `Dialog` or `Sheet`, the main action closes the modal when it returns or
       * its Promise resolves, and leaves it open when it throws or rejects; a
       * second action with an `onClick` ("Limpar") leaves it open. While the
       * Promise runs, the X, Escape and the second action wait for it: give the
       * request a timeout, so a Promise that never settles cannot hold the modal
       * open.
       */
      // biome-ignore lint/suspicious/noConfusingVoidType: a handler that returns nothing, or a Promise to wait for
      onClick?: () => void | Promise<unknown>
      /**
       * Makes it a link (through the `UIProvider`'s `renderLink`). In a `Dialog`
       * or `Sheet`, a click on it also closes the modal. A click with Ctrl, ⌘,
       * Shift or Alt opens the link elsewhere and leaves the page as it is: the
       * modal stays open and `onClick` is not called.
       */
      href?: string
      form?: never
    }
  | {
      /**
       * Submits the form with this `id` (`type="submit" form="…"`): the form in
       * the body of a `Dialog` or `Sheet`. The form's `onSubmit` does the work.
       */
      form: string
      onClick?: never
      href?: never
    }
)

/** The main action of a block: the one filled button. */
export type PrimaryActionSpec = ActionSpec & {
  /**
   * `destructive` for an action that deletes or cannot be undone: the button
   * is red.
   * @default "default"
   */
  tone?: "default" | "destructive"
}

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    value != null &&
    (typeof value === "object" || typeof value === "function") &&
    typeof (value as PromiseLike<unknown>).then === "function"
  )
}

type ActionProp = "primaryAction" | "secondaryAction"

/**
 * An inert action depends on where it is rendered. Conflicting form props
 * can still reach this point from JavaScript or a type assertion.
 */
function useActionWarning(prop: ActionProp, action: ActionSpec, canClose: boolean) {
  const label = action.label
  // A "Cancelar" in a Card or an EmptyState: no modal to close.
  const inert = action.onClick == null && action.href == null && action.form == null && !canClose
  const clickIgnored = action.form != null && action.onClick != null
  const formIgnored = action.form != null && isSafeLink(action.href)
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production") return
    if (inert) {
      console.warn(
        `[${prop}] "${label}" has no \`onClick\`, \`href\` or \`form\`, and there is no modal here to close: the click does nothing.`,
      )
    } else if (formIgnored) {
      console.warn(
        `[${prop}] "${label}" has both \`form\` and \`href\`: the action renders a link and never submits the form. Use one or the other.`,
      )
    } else if (clickIgnored) {
      console.warn(
        `[${prop}] "${label}" has both \`form\` and \`onClick\`: the button submits the form and \`onClick\` is never called. Do the work in the form's \`onSubmit\`.`,
      )
    }
  }, [prop, label, inert, clickIgnored, formIgnored])
}

function ActionButton({
  prop,
  action,
  variant,
  size,
  onDone,
  onEmpty,
  onPendingChange,
}: {
  /** The prop it came from, for the dev warnings. */
  prop: ActionProp
  action: ActionSpec
  variant: "default" | "destructive" | "outline"
  size: "sm" | "md"
  /** After `onClick` returns, or its Promise resolves. */
  onDone?: () => void
  /** On a click when there is no `onClick`, `href` or `form`: a "Cancelar". */
  onEmpty?: () => void
  /** While the Promise of `onClick` runs. */
  onPendingChange?: (pending: boolean) => void
}) {
  useActionWarning(prop, action, onEmpty != null)
  const [pending, setPending] = React.useState(false)
  // A double click lands before React renders `pending`.
  const pendingRef = React.useRef(false)
  const mountedRef = React.useRef(true)
  const latestDone = React.useRef(onDone)
  latestDone.current = onDone
  const latestEmpty = React.useRef(onEmpty)
  latestEmpty.current = onEmpty
  const latestPending = React.useRef(onPendingChange)
  latestPending.current = onPendingChange
  React.useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      // Removed mid-work, because the app moved on (a next step without this
      // action): the block is not left busy. Its Promise still settles, but
      // `settle` no longer reaches the block, so the modal is not closed.
      if (pendingRef.current) latestPending.current?.(false)
    }
  }, [])

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    if (pendingRef.current) return
    // A new tab or window (Ctrl, ⌘, Shift, Alt): the modal stays as it is.
    if (isSafeLink(action.href) && isModifiedClick(event)) return
    // A submit button: the form's own `onSubmit` does the work.
    if (action.form != null) return
    if (action.onClick == null) {
      // A link navigates by itself and, in a modal, closes it on the way out
      // (a client-side route leaves the page mounted); with nothing at all,
      // the action only closes.
      latestEmpty.current?.()
      return
    }
    const result = action.onClick()
    if (!isPromiseLike(result)) {
      latestDone.current?.()
      return
    }
    pendingRef.current = true
    setPending(true)
    latestPending.current?.(true)
    const settle = (done: boolean) => {
      pendingRef.current = false
      if (!mountedRef.current) return
      setPending(false)
      latestPending.current?.(false)
      if (done) latestDone.current?.()
    }
    // A rejection is the app's to show (a toast, an Alert in the body).
    Promise.resolve(result).then(
      () => settle(true),
      () => settle(false),
    )
  }

  return (
    <Button
      variant={variant}
      size={size}
      icon={action.icon}
      href={action.href}
      disabled={action.disabled}
      loading={action.loading === true || pending}
      type={action.form != null ? "submit" : "button"}
      form={action.form}
      onClick={handleClick}
    >
      {action.label}
    </Button>
  )
}

export interface ActionsProps {
  primary?: PrimaryActionSpec
  secondary?: ActionSpec
  align: ButtonGroupAlign
  orientation?: ButtonGroupOrientation
  /** @default "md" */
  size?: "sm" | "md"
  /**
   * A modal's close: after the main action's work is done, on a click on a
   * link action (`href`), and on a click on an action with nothing to do
   * (the "Cancelar").
   */
  onClose?: () => void
  /**
   * While the main action is busy (its Promise runs, or `loading`): the
   * secondary action is disabled meanwhile, and a modal keeps itself open.
   */
  onBusyChange?: (busy: boolean) => void
}

/**
 * The secondary action (outline) before the primary one (filled, or red for
 * `destructive`), in a `ButtonGroup`: the same order and look everywhere.
 */
export function Actions({
  primary,
  secondary,
  align,
  orientation,
  size = "md",
  onClose,
  onBusyChange,
}: ActionsProps) {
  const [pending, setPending] = React.useState(false)
  const busy = pending || primary?.loading === true
  const latestBusy = React.useRef(onBusyChange)
  latestBusy.current = onBusyChange
  React.useEffect(() => {
    latestBusy.current?.(busy)
  }, [busy])
  // Closed or removed mid-work: the modal is not left believing it is busy.
  React.useEffect(() => () => latestBusy.current?.(false), [])
  if (primary == null && secondary == null) return null
  return (
    <ButtonGroup align={align} orientation={orientation}>
      {secondary != null ? (
        <ActionButton
          prop="secondaryAction"
          action={busy ? { ...secondary, disabled: true } : secondary}
          variant="outline"
          size={size}
          onEmpty={onClose}
        />
      ) : null}
      {primary != null ? (
        <ActionButton
          prop="primaryAction"
          action={primary}
          variant={primary.tone === "destructive" ? "destructive" : "default"}
          size={size}
          onDone={onClose}
          onEmpty={onClose}
          onPendingChange={setPending}
        />
      ) : null}
    </ButtonGroup>
  )
}

/** Dev warning: a block given both its node slot and actions as data. */
export function useBothWarning(component: string, slot: string, both: boolean) {
  React.useEffect(() => {
    if (process.env.NODE_ENV === "production" || !both) return
    console.warn(
      `[${component}] got both \`${slot}\` and \`primaryAction\`/\`secondaryAction\`: the actions are drawn and \`${slot}\` is ignored. Give one.`,
    )
  }, [component, slot, both])
}
