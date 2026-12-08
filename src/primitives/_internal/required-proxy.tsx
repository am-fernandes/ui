"use client"

/**
 * Makes a native form stop on an empty required field whose control is not a
 * native one (a button that opens a list, two hour and minute boxes): an
 * empty, required text input, out of sight and of the tab order. The browser
 * fires `invalid` on it, and the field shows the message as its own error
 * (`useNativeError`) and gives the focus to its control. Render it only while
 * the field is empty and not disabled.
 */
export function RequiredProxy({ form }: { form?: string }) {
  return (
    <input
      data-slot="required-proxy"
      form={form}
      required
      value=""
      // Never typed in: it only holds the field's "empty".
      onChange={() => {}}
      tabIndex={-1}
      aria-hidden="true"
      className="sr-only pointer-events-none"
    />
  )
}
