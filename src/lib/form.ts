import { startSubmit } from "../primitives/_internal/use-native-error"

/**
 * Submits a native `<form>` programmatically (e.g. from a `⌘S` shortcut or a
 * `DropdownMenu` item) while routing browser validation messages into the
 * library's field errors instead of showing the native browser bubble.
 */
export function submitForm(
  form: HTMLFormElement | null | undefined,
  submitter?: HTMLElement | null,
): void {
  if (!form) return
  startSubmit(form.ownerDocument)
  form.requestSubmit(submitter ?? undefined)
}

/**
 * Validates a native `<form>` programmatically and surfaces any invalid
 * constraint as the library's own field error instead of the browser bubble.
 */
export function reportFormValidity(form: HTMLFormElement | null | undefined): boolean {
  if (!form) return false
  startSubmit(form.ownerDocument)
  return form.reportValidity()
}
