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
  const l: ToasterLabels = { ...defaultToasterLabels, ...labels }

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
      className="toaster group [&_section]:data-[sonner-toaster]"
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

/** Options accepted by `toast()`, without custom styling escape hatches. */
export type ToastOptions = Omit<
  ExternalToast,
  "className" | "classNames" | "style" | "unstyled" | "descriptionClassName"
>

const FORBIDDEN_TOAST_PROPS = [
  "className",
  "classNames",
  "style",
  "unstyled",
  "descriptionClassName",
] as const

type WithoutStyle<T> = Omit<T, (typeof FORBIDDEN_TOAST_PROPS)[number]>

function sanitizeOptions(data: ToastOptions | undefined): ExternalToast | undefined {
  if (!data) return undefined
  const clean = { ...(data as ExternalToast) }
  for (const key of FORBIDDEN_TOAST_PROPS) delete (clean as Record<string, unknown>)[key]
  return clean
}

/** A string/ReactNode stays as it is; an object result loses its style props. */
function sanitizePromiseResult<T>(result: T): T {
  if (typeof result === "function") {
    return ((data: unknown) =>
      Promise.resolve((result as (value: unknown) => unknown)(data)).then(
        sanitizePromiseResult,
      )) as T
  }
  if (typeof result === "object" && result !== null && !React.isValidElement(result)) {
    return sanitizeOptions(result as ToastOptions) as T
  }
  return result
}

type SonnerPromiseData<Data = unknown> = NonNullable<Parameters<typeof sonnerToast.promise>[1]>
type PromiseResult<T> = T extends (...args: infer Args) => infer Result
  ? (...args: Args) => PromiseResult<Awaited<Result>>
  : T extends React.ReactElement
    ? T
    : T extends object
      ? WithoutStyle<T>
      : T

/** Options accepted by `toast.promise`, without custom styling escape hatches. */
export type ToastPromiseOptions<Data = unknown> = WithoutStyle<
  Omit<SonnerPromiseData<Data>, "loading" | "success" | "error">
> & {
  loading?: PromiseResult<SonnerPromiseData<Data>["loading"]>
  success?: PromiseResult<SonnerPromiseData<Data>["success"]>
  error?: PromiseResult<SonnerPromiseData<Data>["error"]>
}

/**
 * An error has to be read, and usually acted on ("Tentar de novo"): it stays
 * until the user closes it, instead of Sonner's 4 seconds. A `duration` given
 * to the toast still wins.
 */
const errorDefaults: ExternalToast = { duration: Number.POSITIVE_INFINITY }

type PromiseData = NonNullable<Parameters<typeof sonnerToast.promise>[1]>
type PromiseError = PromiseData["error"]

/** The error of `toast.promise`, made to stay like the one of `toast.error`. */
function persistentError(error: PromiseError): PromiseError {
  if (error === undefined) return undefined
  // Sonner takes a node (the message) or an object with the toast's options.
  const extend = (result: unknown) =>
    typeof result === "object" && result !== null && !React.isValidElement(result)
      ? {
          ...errorDefaults,
          ...(sanitizeOptions(result as ToastOptions) as { message: React.ReactNode }),
        }
      : { ...errorDefaults, message: result as React.ReactNode }
  if (typeof error === "function") {
    return async (reason: unknown) => extend(await (error as (reason: unknown) => unknown)(reason))
  }
  return extend(error)
}

/** `toast.promise` data: the same styles stripped from the top level and from each result. */
function sanitizePromiseData(
  data: ToastPromiseOptions<unknown> | undefined,
): SonnerPromiseData | undefined {
  if (!data) return undefined
  const clean = sanitizeOptions(data as ToastOptions) as SonnerPromiseData
  return {
    ...clean,
    ...(data.loading === undefined ? null : { loading: sanitizePromiseResult(data.loading) }),
    ...(data.success === undefined ? null : { success: sanitizePromiseResult(data.success) }),
    ...(data.error === undefined ? null : { error: persistentError(data.error) }),
  }
}

type ToastMessage = Parameters<typeof sonnerToast>[0]

export interface ToastFn {
  (message: ToastMessage, data?: ToastOptions): string | number
  success: (message: ToastMessage, data?: ToastOptions) => string | number
  info: (message: ToastMessage, data?: ToastOptions) => string | number
  warning: (message: ToastMessage, data?: ToastOptions) => string | number
  error: (message: ToastMessage, data?: ToastOptions) => string | number
  loading: (message: ToastMessage, data?: ToastOptions) => string | number
  message: (message: ToastMessage, data?: ToastOptions) => string | number
  promise: <ToastData>(
    promise: Parameters<typeof sonnerToast.promise>[0],
    data?: ToastPromiseOptions<ToastData>,
  ) => ReturnType<typeof sonnerToast.promise>
  dismiss: typeof sonnerToast.dismiss
}

/**
 * Sonner's `toast`, with two differences: errors (`toast.error` and the error
 * of `toast.promise`) stay until they are closed, and custom styling options
 * (`className`, `style`, `unstyled`) are stripped.
 */
const toast: ToastFn = Object.assign(
  (message: ToastMessage, data?: ToastOptions) => sonnerToast(message, sanitizeOptions(data)),
  {
    success: (message: ToastMessage, data?: ToastOptions) =>
      sonnerToast.success(message, sanitizeOptions(data)),
    info: (message: ToastMessage, data?: ToastOptions) =>
      sonnerToast.info(message, sanitizeOptions(data)),
    warning: (message: ToastMessage, data?: ToastOptions) =>
      sonnerToast.warning(message, sanitizeOptions(data)),
    error: (message: ToastMessage, data?: ToastOptions) =>
      sonnerToast.error(message, { ...errorDefaults, ...sanitizeOptions(data) }),
    loading: (message: ToastMessage, data?: ToastOptions) =>
      sonnerToast.loading(message, sanitizeOptions(data)),
    message: (message: ToastMessage, data?: ToastOptions) =>
      sonnerToast.message(message, sanitizeOptions(data)),
    promise: ((promise, data) =>
      sonnerToast.promise(promise, sanitizePromiseData(data))) as ToastFn["promise"],
    dismiss: sonnerToast.dismiss,
  },
)

export { Toaster, toast }
