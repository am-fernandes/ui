"use client"

import type * as React from "react"

import { startSubmit } from "./use-native-error"

/**
 * Makes a native form stop on an empty required field whose control is not a
 * native one (a button that opens a list, two hour and minute boxes): an
 * empty, required text input, out of sight and of the tab order. The browser
 * fires `invalid` on it, and the field shows the message as its own error
 * (`useNativeError`) and gives the focus to its control. Render it only while
 * the field is empty and not disabled.
 */
export function RequiredProxy({ form, kind }: { form?: string; kind?: "choice" | "check-group" }) {
  return (
    <input
      data-slot="required-proxy"
      // What the empty field asks of the person: "Escolha uma opção." or
      // "Marque pelo menos uma opção.", not "Preencha".
      data-required-kind={kind}
      form={form}
      required
      value=""
      // Never typed in: it only holds the field's "empty".
      onChange={() => {}}
      onFocus={takeBackBrowserFocus}
      tabIndex={-1}
      aria-hidden="true"
      className="sr-only pointer-events-none"
    />
  )
}

/**
 * A hidden native input only gets focus from the browser stopping a submit
 * the library did not see start: the app's own `form.requestSubmit()` or
 * `form.reportValidity()` (a menu item, a shortcut, code after an `await`).
 * The browser would leave the focus on a 1px spot nobody can see and point
 * its bubble at it. The field takes over: the check runs again as a submit,
 * so the message goes under the field and the focus to its control, and the
 * browser's bubble goes with the focus it was anchored to.
 */
export function takeBackBrowserFocus(event: React.FocusEvent<HTMLInputElement>) {
  const input = event.currentTarget
  const doc = input.ownerDocument
  startSubmit(doc)
  input.checkValidity()
  // Valid after all, or no field caught it: at least leave the hidden spot.
  if (doc.activeElement === input) input.blur()
}
