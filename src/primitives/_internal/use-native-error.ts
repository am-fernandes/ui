"use client"

import * as React from "react"

type FormControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement


const FOCUSABLE =
  'button:not([disabled]), [href], input:not([type="hidden"]):not([aria-hidden="true"]), select:not([aria-hidden="true"]), textarea, [tabindex]:not([tabindex="-1"])'

/**
 * A submit the user started, in this task: a click on a button, or Enter.
 * Only then does the browser show its bubble. An app's `checkValidity()`
 * fires the same `invalid` events and shows nothing, and so do the fields;
 * a `requestSubmit()` or `reportValidity()` from a button's click counts.
 */
let submitting = false
/** The first field stopped in this submit takes the focus, as the browser's bubble does. */
let focusTaken = false
let watchers = 0
let endTimer: ReturnType<typeof setTimeout> | undefined

function startSubmit() {
  submitting = true
  focusTaken = false
  // The invalid events come in this task, right after the click or the key.
  clearTimeout(endTimer)
  endTimer = setTimeout(() => {
    submitting = false
  }, 0)
}

/**
 * Whether a field stopped by the browser takes the focus. In a submit the
 * user started, only the first one does, as with the browser's bubble.
 * Outside one (an app's `reportValidity()`), a field that shows its own
 * message on any `invalid`, like FileUpload, keeps taking it.
 */
export function claimSubmitFocus(): boolean {
  if (!submitting) return true
  if (focusTaken) return false
  focusTaken = true
  return true
}

function onClick(event: MouseEvent) {
  const target = event.target
  if (
    target instanceof Element &&
    target.closest('button, input[type="submit"], input[type="image"]')
  ) {
    startSubmit()
  }
}

function onKeyDown(event: KeyboardEvent) {
  // Enter in a field submits its form (implicit submission).
  if (event.key === "Enter" && !event.isComposing) startSubmit()
}

function watchSubmits(doc: Document) {
  if (watchers++ === 0) {
    doc.addEventListener("click", onClick, true)
    doc.addEventListener("keydown", onKeyDown, true)
  }
  return () => {
    if (--watchers === 0) {
      doc.removeEventListener("click", onClick, true)
      doc.removeEventListener("keydown", onKeyDown, true)
    }
  }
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

/**
 * The message to show. A browser always gives an invalid control one; if it
 * did not, the browser's own words for an empty required field stand in, in
 * the browser's language like every other message (a fixed text here would be
 * the only one in pt-BR). With no words at all, "": the field then leaves the
 * event to the browser rather than turn red with nothing to say.
 */
function messageOf(control: FormControl): string {
  if (control.validationMessage) return control.validationMessage
  const probe = control.ownerDocument.createElement("input")
  probe.required = true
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

  React.useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const doc = root.ownerDocument
    const stopWatching = watchSubmits(doc)

    const onInvalid = (event: Event) => {
      const control = event.target
      if (!submitting || !isControl(control)) return
      const message = messageOf(control)
      if (!message) return
      event.preventDefault()
      setNativeError(message)
      if (claimSubmitFocus()) focusField(root, controlId, control)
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
      if (event.target instanceof Node && event.target.contains(root)) setNativeError(undefined)
    }

    root.addEventListener("invalid", onInvalid, true)
    root.addEventListener("input", onEdit, true)
    root.addEventListener("change", onEdit, true)
    root.addEventListener("click", onEdit, true)
    root.addEventListener("focusout", onLeave)
    doc.addEventListener("reset", onReset, true)
    return () => {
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
