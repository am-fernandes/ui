"use client"

import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import * as React from "react"
import {
  type ExternalToast,
  Toaster as Sonner,
  type ToasterProps as SonnerToasterProps,
  toast as sonnerToast,
} from "sonner"
import { mergeLabels, useLibraryLabels } from "../primitives/_internal/library-labels"

// A typed toast is neutral by default: the popover surface, with the icon in
// the status colour. With `richColors` it takes the strong fill of the status.
// Sonner's own tinted palette is replaced through its CSS variables: utility
// classes would lose to its stylesheet, which is not in a cascade layer.
const iconClass = "size-4 group-data-[rich-colors=true]/toast:text-current"

const defaultIcons: NonNullable<SonnerToasterProps["icons"]> = {
  success: <CircleCheckIcon className={`${iconClass} text-success`} />,
  info: <InfoIcon className={`${iconClass} text-link`} />,
  warning: <TriangleAlertIcon className={`${iconClass} text-warning`} />,
  error: <OctagonXIcon className={`${iconClass} text-destructive-text`} />,
  loading: <Loader2Icon className="size-4 animate-spin motion-reduce:animate-none" />,
}

// `group/toast` is what lets the icon read the toast's `data-rich-colors`.
const defaultClassNames = { toast: "group/toast" }

const defaultStyle = {
  "--normal-bg": "var(--popover)",
  "--normal-text": "var(--popover-foreground)",
  "--normal-border": "var(--border-strong)",
  "--success-bg": "var(--success)",
  "--success-text": "var(--success-foreground)",
  "--success-border": "transparent",
  "--error-bg": "var(--destructive)",
  "--error-text": "var(--destructive-foreground)",
  "--error-border": "transparent",
  "--warning-bg": "var(--warning)",
  "--warning-text": "var(--warning-foreground)",
  "--warning-border": "transparent",
  "--info-bg": "var(--info)",
  "--info-text": "var(--info-foreground)",
  "--info-border": "transparent",
  // A floating surface, like Popover and Dialog.
  "--border-radius": "var(--radius-container)",
  // Override Sonner's default 999999999 to keep toasts inside the system scale.
  zIndex: "var(--z-toast)",
  // A modal turns pointer events off on <body>: the toasts stay clickable.
  pointerEvents: "auto",
} as React.CSSProperties

/**
 * Keeps the toasts usable while a modal is open.
 *
 * A modal (Dialog, AlertDialog, Sheet, a modal menu) makes the page behind it
 * inert, and the toasts are part of that page for it:
 *
 * - `<body>` gets `pointer-events: none`. The toaster turns them back on for
 *   itself (`pointerEvents: "auto"` in its style), so a toast can be clicked.
 * - The modal's focus trap listens on `document` and sends focus back the
 *   moment it leaves the modal, so Alt+T and Tab never reached a toast. The
 *   two events it listens to are stopped at `<html>`, one step before, when
 *   focus is going into the toasts. Focus leaving them is not touched: the
 *   trap takes it back into the modal, as for any other element.
 * - Escape with focus in the toasts hands focus back to where it was (Sonner
 *   restores it on blur) instead of leaving it there. The modals do not close
 *   on that Escape (`isToastFocused`).
 */
function useToastsAboveModals(sectionRef: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const root = document.documentElement
    const inToasts = (node: EventTarget | null) => node instanceof Node && section.contains(node)

    const onFocusIn = (event: FocusEvent) => {
      if (inToasts(event.target)) event.stopPropagation()
    }
    const onFocusOut = (event: FocusEvent) => {
      if (inToasts(event.relatedTarget)) event.stopPropagation()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      const active = document.activeElement
      if (event.key === "Escape" && active instanceof HTMLElement && inToasts(active)) {
        active.blur()
      }
    }
    root.addEventListener("focusin", onFocusIn)
    root.addEventListener("focusout", onFocusOut)
    section.addEventListener("keydown", onKeyDown)
    return () => {
      root.removeEventListener("focusin", onFocusIn)
      root.removeEventListener("focusout", onFocusOut)
      section.removeEventListener("keydown", onKeyDown)
    }
  }, [sectionRef])
}

export interface ToasterLabels {
  /** Name of the notification region. Sonner appends the shortcut ("alt+T"). */
  region: string
  /** Name of the X of each toast. */
  close: string
}

export const defaultToasterLabels: ToasterLabels = {
  region: "Notificações",
  close: "Fechar notificação",
}

export interface ToasterProps {
  /**
   * Paints typed toasts with the strong status fill (`success`, `error`,
   * `warning`, `info`). Without it, the toast stays neutral and only the icon
   * carries the status colour.
   * @default false
   */
  richColors?: boolean
  /**
   * Shows an X on every toast. On by default: an error stays until it is
   * closed, and nobody should have to wait for a toast to leave.
   * @default true
   */
  closeButton?: boolean
  /** Default lifetime (ms) of non-error toasts. Errors stay until closed. */
  duration?: number
  /** Expand stacked toasts by default without hovering. */
  expand?: boolean
  /** Maximum number of visible toasts at once. */
  visibleToasts?: number
  /** Texts read by screen readers. Defaults in `defaultToasterLabels`. */
  labels?: Partial<ToasterLabels>
}

/**
 * Container of the toasts. Mount one at the root of the app (or use
 * `<UIProvider>`) and fire them with `toast()` from anywhere.
 *
 * Position (`bottom-right`), icons, colours, radius and z-index are owned by
 * the design system and cannot be overridden per app.
 */
function Toaster({
  richColors = false,
  closeButton = true,
  duration,
  expand,
  visibleToasts,
  labels,
}: ToasterProps) {
  // Two toasters would show every toast twice: only the first one mounted
  // draws, and the next takes over when it leaves.
  if (!useIsFirstToaster()) return null
  return (
    <MountedToaster
      richColors={richColors}
      closeButton={closeButton}
      duration={duration}
      expand={expand}
      visibleToasts={visibleToasts}
      labels={labels}
    />
  )
}

Toaster.displayName = "Toaster"

const toasterInstances: object[] = []
const toasterListeners = new Set<() => void>()

function subscribeToasters(listener: () => void) {
  toasterListeners.add(listener)
  return () => {
    toasterListeners.delete(listener)
  }
}

function notifyToasters() {
  for (const listener of toasterListeners) listener()
}

/**
 * Whether this toaster is the one that draws. Not registered yet (the first
 * render, the server): it draws, so the only toaster never waits a commit.
 */
function useIsFirstToaster(): boolean {
  const [token] = React.useState(() => ({}))
  React.useEffect(() => {
    toasterInstances.push(token)
    if (toasterInstances.length > 1 && process.env.NODE_ENV !== "production") {
      console.warn(
        "[Toaster] is already mounted: every toast would show twice. Mount one, at the root (or use <UIProvider>).",
      )
    }
    notifyToasters()
    return () => {
      const index = toasterInstances.indexOf(token)
      if (index !== -1) toasterInstances.splice(index, 1)
      notifyToasters()
    }
  }, [token])
  return React.useSyncExternalStore(
    subscribeToasters,
    () => toasterInstances.indexOf(token) <= 0,
    () => true,
  )
}

function MountedToaster({
  richColors,
  closeButton,
  duration,
  expand,
  visibleToasts,
  labels,
}: ToasterProps) {
  const sectionRef = React.useRef<HTMLElement>(null)
  useToastsAboveModals(sectionRef)
  const l: ToasterLabels = mergeLabels(defaultToasterLabels, useLibraryLabels("toaster"), labels)

  return (
    <Sonner
      ref={sectionRef}
      position="bottom-right"
      richColors={richColors}
      duration={duration}
      expand={expand}
      visibleToasts={visibleToasts}
      // sonner forwards className but drops unknown data-* props from the root, so we
      // tag via class instead — tests query for the toaster element below.
      className="toaster group"
      icons={defaultIcons}
      closeButton={closeButton}
      containerAriaLabel={l.region}
      toastOptions={{
        closeButtonAriaLabel: l.close,
        classNames: defaultClassNames,
      }}
      style={defaultStyle}
    />
  )
}

// ---- toast() ------------------------------------------------------------------

/** A button inside a toast: the text and what it does. The look is the library's. */
export interface ToastAction {
  label: string
  onClick: (event: React.MouseEvent<HTMLButtonElement>) => void
}

/**
 * What `toast()` accepts: the text and the behaviour, never the look.
 * Position, icons, colours, radius and the buttons' style belong to the
 * library; a toast says what happened and, at most, offers one action.
 */
export interface ToastOptions {
  /** Same `id` replaces the toast in place ("Salvando…" → "Salvo."). */
  id?: string | number
  /** A second line under the message. Text only. */
  description?: string
  /** Lifetime in ms. Errors stay until closed unless this is given. */
  duration?: number
  /**
   * `false` keeps the toast until code dismisses it (`toast.dismiss(id)`):
   * no X, no swipe and no timer, unless a `duration` is given. Not with
   * `cancel`, which could not close it.
   */
  dismissible?: boolean
  /** The one thing to do about it ("Desfazer", "Tentar de novo"). */
  action?: ToastAction
  /** A secondary button that closes the toast ("Fechar", "Agora não"). */
  cancel?: ToastAction
  /**
   * Called when it is closed: the X, a swipe or `toast.dismiss(id)`. Not
   * after `cancel`, whose own `onClick` already runs.
   */
  onDismiss?: () => void
  /** Called when it leaves by itself, at the end of `duration`. */
  onAutoClose?: () => void
}

/** A result of `toast.promise`: the message, or the message with its options. */
export type ToastPromiseResult = string | (ToastOptions & { message: string })

/** What `toast.promise` shows while the promise runs and once it settles. */
export interface ToastPromiseOptions<Data = unknown> {
  loading?: string
  success?: ToastPromiseResult | ((data: Data) => ToastPromiseResult | Promise<ToastPromiseResult>)
  error?:
    | ToastPromiseResult
    // biome-ignore lint/suspicious/noExplicitAny: a rejection can be anything; `(e: Error) => e.message` has to type-check, as in Sonner.
    | ((reason: any) => ToastPromiseResult | Promise<ToastPromiseResult>)
  description?: string
  duration?: number
  id?: string | number
}

function devWarn(message: string) {
  if (process.env.NODE_ENV !== "production") console.warn(`[toast] ${message}`)
}

/** The message as text: anything else (JSX, a function) is not part of the API. */
function textOf(value: unknown, what: string): string | undefined {
  if (value === undefined || value === null) return undefined
  if (typeof value === "string" || typeof value === "number") return String(value)
  devWarn(`${what} must be text; ${typeof value} was given and dropped.`)
  return undefined
}

function actionOf(value: unknown, what: string): ToastAction | undefined {
  if (value === undefined || value === null) return undefined
  const candidate = value as Partial<ToastAction>
  if (
    typeof value === "object" &&
    !React.isValidElement(value) &&
    typeof candidate.onClick === "function" &&
    textOf(candidate.label, `${what}.label`) !== undefined
  ) {
    return { label: String(candidate.label), onClick: candidate.onClick }
  }
  devWarn(`${what} must be { label, onClick }; it was dropped.`)
  return undefined
}

/**
 * Keeps only the options of `ToastOptions`, rebuilt from scratch: whatever
 * else reaches here at runtime (`className`, `style`, `position`, `icon`,
 * `invert`, `richColors`, `actionButtonStyle`, a JSX action…) is dropped.
 */
function sanitizeOptions(data: ToastOptions | undefined): ExternalToast | undefined {
  if (!data) return undefined
  const clean: ExternalToast = {}
  if (data.id !== undefined) clean.id = data.id
  const description = textOf(data.description, "description")
  if (description !== undefined) clean.description = description
  if (typeof data.duration === "number") clean.duration = data.duration
  if (typeof data.dismissible === "boolean") clean.dismissible = data.dismissible
  const action = actionOf(data.action, "action")
  if (action) clean.action = action
  const cancel = actionOf(data.cancel, "cancel")
  if (cancel && data.dismissible === false) {
    devWarn("`cancel` cannot close a toast with `dismissible: false`; it was dropped.")
  } else if (cancel) clean.cancel = cancel
  if (data.dismissible === false) {
    // Sonner only stops the swipe: its X stayed, doing nothing, and the
    // toast still left after 4 seconds.
    clean.closeButton = false
    clean.duration ??= Number.POSITIVE_INFINITY
  }
  const { onDismiss, onAutoClose } = data
  if (typeof onDismiss === "function") clean.onDismiss = () => onDismiss()
  if (typeof onAutoClose === "function") clean.onAutoClose = () => onAutoClose()
  return clean
}

/**
 * An error has to be read, and usually acted on ("Tentar de novo"): it stays
 * until the user closes it, instead of Sonner's 4 seconds. A `duration` given
 * to the toast still wins.
 */
const errorDefaults: ExternalToast = { duration: Number.POSITIVE_INFINITY }

type SonnerPromiseData = NonNullable<Parameters<typeof sonnerToast.promise>[1]>
type SonnerResult = { message: string } & ExternalToast

/** One result of `toast.promise`, cleaned: text, or text plus allowed options. */
function cleanResult(result: unknown, what: string, defaults?: ExternalToast): SonnerResult {
  if (typeof result === "object" && result !== null && !React.isValidElement(result)) {
    const { message, ...options } = result as ToastOptions & { message?: unknown }
    return {
      ...defaults,
      ...sanitizeOptions(options),
      message: textOf(message, `${what}.message`) ?? "",
    }
  }
  return { ...defaults, message: textOf(result, what) ?? "" }
}

function cleanPromiseResult(result: unknown, what: string, defaults?: ExternalToast) {
  if (result === undefined) return undefined
  if (typeof result === "function") {
    return async (value: unknown) =>
      cleanResult(await (result as (v: unknown) => unknown)(value), what, defaults)
  }
  return cleanResult(result, what, defaults)
}

/** `toast.promise` data, rebuilt from the allowed options only. */
function sanitizePromiseData(data: ToastPromiseOptions<unknown> | undefined) {
  if (!data) return undefined
  const clean: Record<string, unknown> = {}
  if (data.id !== undefined) clean.id = data.id
  const description = textOf(data.description, "description")
  if (description !== undefined) clean.description = description
  if (typeof data.duration === "number") clean.duration = data.duration
  const loading = textOf(data.loading, "loading")
  if (loading !== undefined) clean.loading = loading
  const success = cleanPromiseResult(data.success, "success")
  if (success !== undefined) clean.success = success
  // The error of `toast.promise` stays like the one of `toast.error`.
  const error = cleanPromiseResult(data.error, "error", errorDefaults)
  if (error !== undefined) clean.error = error
  return clean as SonnerPromiseData
}

export interface ToastFn {
  (message: string, data?: ToastOptions): string | number
  success: (message: string, data?: ToastOptions) => string | number
  info: (message: string, data?: ToastOptions) => string | number
  warning: (message: string, data?: ToastOptions) => string | number
  error: (message: string, data?: ToastOptions) => string | number
  loading: (message: string, data?: ToastOptions) => string | number
  message: (message: string, data?: ToastOptions) => string | number
  promise: <ToastData>(
    promise: Promise<ToastData> | (() => Promise<ToastData>),
    data?: ToastPromiseOptions<ToastData>,
  ) => ReturnType<typeof sonnerToast.promise>
  dismiss: (id?: string | number) => string | number | undefined
}

let warnedNoToaster = false

/**
 * A toast with no `Toaster` mounted shows nothing, silently. Checked a tick
 * later: a child's mount effect runs before the root's `Toaster` registers.
 */
function warnIfNoToaster() {
  if (process.env.NODE_ENV === "production" || warnedNoToaster) return
  setTimeout(() => {
    if (warnedNoToaster || toasterInstances.length > 0) return
    warnedNoToaster = true
    devWarn(
      "no <Toaster /> is mounted, so the toast does not show. Mount <UIProvider> (or <Toaster />) once, at the root.",
    )
  }, 0)
}

const show =
  (fire: (message: string, data?: ExternalToast) => string | number, defaults?: ExternalToast) =>
  (message: string, data?: ToastOptions) => {
    warnIfNoToaster()
    return fire(textOf(message, "message") ?? "", { ...defaults, ...sanitizeOptions(data) })
  }

/**
 * Sonner's `toast`, closed: a text message and the options of `ToastOptions`.
 * Errors (`toast.error` and the error of `toast.promise`) stay until they are
 * closed. Anything else given at runtime (styles, position, icons, JSX) is
 * dropped, with a warning outside production for what was not text.
 */
const toast: ToastFn = Object.assign(show(sonnerToast), {
  success: show(sonnerToast.success),
  info: show(sonnerToast.info),
  warning: show(sonnerToast.warning),
  error: show(sonnerToast.error, errorDefaults),
  loading: show(sonnerToast.loading),
  message: show(sonnerToast.message),
  promise: ((promise, data) => {
    warnIfNoToaster()
    return sonnerToast.promise(
      promise as Parameters<typeof sonnerToast.promise>[0],
      sanitizePromiseData(data as ToastPromiseOptions<unknown>),
    )
  }) as ToastFn["promise"],
  dismiss: (id?: string | number) => sonnerToast.dismiss(id),
})

export { Toaster, toast }
