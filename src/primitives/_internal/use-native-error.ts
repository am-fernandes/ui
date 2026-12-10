"use client"

import * as React from "react"

type FormControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([type="hidden"]):not([aria-hidden="true"]), select:not([aria-hidden="true"]), textarea, [tabindex]:not([tabindex="-1"])'

interface DocSubmitState {
  /** A submit started by the user or `submitForm()` / `reportFormValidity()` in this task. */
  submitting: boolean
  /** The first field stopped in this submit takes the focus, as the browser's bubble does. */
  focusTaken: boolean
  watchers: number
  endTimer: ReturnType<typeof setTimeout> | undefined
  /**
   * One per field showing a browser error: drops it if the field is now
   * valid. A value written by code (react-hook-form's `setValue`, a CEP
   * lookup filling the street) fires no event and re-renders nothing, so
   * the fields are checked again on every submit and every focus change.
   */
  rechecks: Set<() => void>
  onClick: (event: MouseEvent) => void
  onKeyDown: (event: KeyboardEvent) => void
  onFocusIn: () => void
}

const docStates = new WeakMap<Document, DocSubmitState>()

function isSubmitControl(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false
  const control = target.closest("button, input")
  if (control instanceof HTMLButtonElement) return control.type === "submit"
  if (control instanceof HTMLInputElement) {
    return control.type === "submit" || control.type === "image"
  }
  return false
}

function getDocState(doc: Document): DocSubmitState {
  let state = docStates.get(doc)
  if (!state) {
    state = {
      submitting: false,
      focusTaken: false,
      watchers: 0,
      endTimer: undefined,
      rechecks: new Set(),
      onClick(event: MouseEvent) {
        if (isSubmitControl(event.target)) startSubmit(doc)
      },
      onKeyDown(event: KeyboardEvent) {
        if (event.key !== "Enter" || event.isComposing) return
        const target = event.target
        if (
          target instanceof Element &&
          (target.closest("form") !== null || target.hasAttribute("form"))
        ) {
          startSubmit(doc)
        }
      },
      onFocusIn() {
        recheckFields(doc)
      },
    }
    docStates.set(doc, state)
  }
  return state
}

/**
 * Marks a submit in progress on `doc` for the current task so `useNativeError`
 * intercepts `invalid` events and renders them as library field errors instead
 * of browser bubbles.
 */
export function startSubmit(doc: Document) {
  const state = getDocState(doc)
  // Before the browser validates: a field made valid by code loses its old
  // error now, and the ones still invalid get a fresh one from `invalid`.
  recheckFields(doc)
  state.submitting = true
  state.focusTaken = false
  clearTimeout(state.endTimer)
  state.endTimer = setTimeout(() => {
    state.submitting = false
  }, 0)
}

/**
 * Whether a submit the user started (or `submitForm` / `reportFormValidity`)
 * is currently being validated. A `checkValidity()` / `reportValidity()` the
 * app calls outside those helpers must not turn fields red or move focus.
 */
export function isSubmitInProgress(doc?: Document): boolean {
  const targetDoc = doc ?? (typeof document !== "undefined" ? document : undefined)
  return targetDoc ? Boolean(docStates.get(targetDoc)?.submitting) : false
}

/**
 * Whether a field stopped by the browser takes the focus. In a submit started
 * by the user (or via `submitForm` / `reportFormValidity`), only the first one
 * does, as with the browser's bubble. Outside one, a field that shows its own
 * message on any `invalid`, like FileUpload, keeps taking it.
 */
export function claimSubmitFocus(doc?: Document): boolean {
  const targetDoc = doc ?? (typeof document !== "undefined" ? document : undefined)
  const state = targetDoc ? docStates.get(targetDoc) : undefined
  if (!state?.submitting) return true
  if (state.focusTaken) return false
  state.focusTaken = true
  return true
}

function recheckFields(doc: Document) {
  const state = docStates.get(doc)
  if (!state) return
  for (const recheck of state.rechecks) recheck()
}

function watchSubmits(doc: Document) {
  const state = getDocState(doc)
  if (state.watchers++ === 0) {
    doc.addEventListener("click", state.onClick, true)
    doc.addEventListener("keydown", state.onKeyDown, true)
    doc.addEventListener("focusin", state.onFocusIn, true)
  }
  return () => {
    if (--state.watchers === 0) {
      doc.removeEventListener("click", state.onClick, true)
      doc.removeEventListener("keydown", state.onKeyDown, true)
      doc.removeEventListener("focusin", state.onFocusIn, true)
    }
  }
}

/**
 * Keeps the document's submit watcher alive for a field that shows its own
 * validation message (FileUpload), without going through `useNativeError`.
 */
export function useSubmitState() {
  React.useEffect(() => {
    if (typeof document === "undefined") return
    return watchSubmits(document)
  }, [])
}

function isControl(node: EventTarget | null): node is FormControl {
  return (
    node instanceof HTMLInputElement ||
    node instanceof HTMLSelectElement ||
    node instanceof HTMLTextAreaElement
  )
}

/** The first native control of the field the browser would stop a submit on. */
function firstInvalid(root: HTMLElement): FormControl | null {
  for (const control of root.querySelectorAll("input, select, textarea")) {
    if (isControl(control) && control.willValidate && !control.validity.valid) return control
  }
  return null
}

/** Whether any native control inside `root` belongs to `form` (including via `form="id"`). */
function belongsToForm(root: HTMLElement, form: HTMLFormElement): boolean {
  if (form.contains(root)) return true
  for (const control of root.querySelectorAll("input, select, textarea")) {
    if (isControl(control) && control.form === form) return true
  }
  return false
}

/**
 * The message to show. A browser always gives an invalid control one; if it
 * did not, probe a matching native constraint so the fallback stays in the
 * browser's language and reflects the actual failure kind when possible.
 * With no words at all, "": the field leaves the event to the browser rather
 * than turn red with nothing to say.
 */
function messageOf(control: FormControl): string {
  if (control.validationMessage) return control.validationMessage
  const probe = control.ownerDocument.createElement("input")
  const v = control.validity
  if (v.typeMismatch && control instanceof HTMLInputElement) {
    probe.type = control.type
    probe.value = "x"
  } else if (v.rangeUnderflow) {
    probe.type = "number"
    probe.min = "1"
    probe.value = "0"
  } else if (v.rangeOverflow) {
    probe.type = "number"
    probe.max = "0"
    probe.value = "1"
  } else if (v.patternMismatch) {
    probe.pattern = "[0-9]+"
    probe.value = "x"
  } else {
    probe.required = true
  }
  return probe.validationMessage
}

/** Hidden from people: a component's native input behind a custom control. */
function isHidden(control: FormControl) {
  return (
    (control instanceof HTMLInputElement && control.type === "hidden") ||
    control.closest('[aria-hidden="true"], [hidden]') !== null
  )
}

/** The control people use: the one the label names, else the invalid one, else the first focusable. */
function focusField(root: HTMLElement, controlId: string | undefined, control: FormControl) {
  const doc = root.ownerDocument
  const candidates = [
    controlId ? doc.getElementById(controlId) : null,
    isHidden(control) ? null : control,
    root.querySelector<HTMLElement>(FOCUSABLE),
  ]
  for (const element of candidates) {
    if (!element || !root.contains(element)) continue
    element.focus()
    if (doc.activeElement === element) return
  }
}

/**
 * The browser's validation bubble, in the field's own error instead. When a
 * submit the user started stops on this field (`required`, `pattern`,
 * `min`/`max`, `type="email"`, or a `setCustomValidity` message), the message
 * the bubble would show goes under the field, the field turns red and the
 * first field stopped takes the focus; the bubble does not appear.
 *
 * It goes when the value becomes valid, and is brought up to date when the
 * field is left still invalid. The app's own `error` wins over it. Give the
 * ref to the field's root: `invalid` is caught there, in the capture phase,
 * from any native control inside, the hidden one of a custom control too.
 *
 * Returns the error to show (`error`, else the browser's) and the root's ref.
 */
export function useNativeError(
  error: string | undefined,
  controlId?: string,
): [string | undefined, React.RefObject<HTMLDivElement | null>] {
  const rootRef = React.useRef<HTMLDivElement | null>(null)
  const [nativeError, setNativeError] = React.useState<string | undefined>(undefined)
  const shownRef = React.useRef(false)
  shownRef.current = nativeError !== undefined

  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const doc = root.ownerDocument
    const stopWatching = watchSubmits(doc)
    const dropIfValid = () => {
      if (shownRef.current && !firstInvalid(root)) setNativeError(undefined)
    }
    const { rechecks } = getDocState(doc)
    rechecks.add(dropIfValid)

    const onInvalid = (event: Event) => {
      const control = event.target
      if (!docStates.get(doc)?.submitting || !isControl(control)) return
      const message = messageOf(control)
      if (!message) return
      event.preventDefault()
      setNativeError(message)
      if (claimSubmitFocus(doc)) focusField(root, controlId, control)
    }
    // Checked once the edit has landed: a custom control (Radix's checkbox,
    // radio, select) writes its hidden input after the click, from its own
    // state, with no re-render of the field and no input or change event.
    let recheck: ReturnType<typeof setTimeout> | undefined
    const onEdit = () => {
      clearTimeout(recheck)
      recheck = setTimeout(() => {
        if (!firstInvalid(root)) setNativeError(undefined)
      }, 0)
    }
    const onLeave = (event: FocusEvent) => {
      if (event.relatedTarget instanceof Node && root.contains(event.relatedTarget)) return
      const control = firstInvalid(root)
      setNativeError((shown) => (shown && control ? messageOf(control) || shown : undefined))
    }
    const onReset = (event: Event) => {
      if (event.target instanceof HTMLFormElement && belongsToForm(root, event.target)) {
        setNativeError(undefined)
      }
    }

    root.addEventListener("invalid", onInvalid, true)
    root.addEventListener("input", onEdit, true)
    root.addEventListener("change", onEdit, true)
    root.addEventListener("click", onEdit, true)
    root.addEventListener("focusout", onLeave)
    doc.addEventListener("reset", onReset, true)
    return () => {
      rechecks.delete(dropIfValid)
      stopWatching()
      clearTimeout(recheck)
      root.removeEventListener("invalid", onInvalid, true)
      root.removeEventListener("input", onEdit, true)
      root.removeEventListener("change", onEdit, true)
      root.removeEventListener("click", onEdit, true)
      root.removeEventListener("focusout", onLeave)
      doc.removeEventListener("reset", onReset, true)
    }
  }, [controlId])

  // A custom control writes its hidden input when it re-renders, with no
  // event: the error goes once the value it now holds is valid.
  React.useEffect(() => {
    const root = rootRef.current
    if (nativeError !== undefined && root && !firstInvalid(root)) setNativeError(undefined)
  })

  const shown = error != null && error !== "" ? error : nativeError
  return [shown, rootRef]
}
