/**
 * The library's own dev warnings, the ones it logs when it is misused: each
 * starts with the name of the component, prop or function in brackets
 * (`[Button] …`, `[UIProvider] …`, `[primaryAction] …`, `[toast] …`).
 * React's and Radix's start with "Warning:", and tools' with a lowercase word
 * (`[vite]`, `[hmr]`): those are not the lib's.
 * src/contracts/story-console.test.ts keeps every warning of the lib in this
 * form.
 */
export const LIB_WARNING = /^\[(?:[A-Z][A-Za-z]*|[a-z]+(?:[A-Z][a-z]*)+|toast)\] /

/** Whether the arguments of a `console.warn` are a dev warning of the lib. */
export function isLibWarning(args: unknown[]): boolean {
  const [message] = args
  return typeof message === "string" && LIB_WARNING.test(message)
}
