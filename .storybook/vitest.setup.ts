import { afterEach, beforeEach } from "vitest"

/**
 * Setup of the `storybook` Vitest project (vitest.config.ts): a story that
 * logs a `console.error` fails, as `--failOnConsole` did in the test-runner.
 * React reports a bad prop, a missing key or an update outside `act` there,
 * and so does the lib's dev guard for misuse. The message still goes to the
 * console, so the failure shows what was logged.
 *
 * Storybook's own annotations (.storybook/preview.tsx and the addons') are
 * applied by @storybook/addon-vitest: no `setProjectAnnotations` here.
 */
const original = console.error
let logged: unknown[][] = []

beforeEach(() => {
  logged = []
  console.error = (...args: unknown[]) => {
    logged.push(args)
    original(...args)
  }
})

afterEach(() => {
  console.error = original
  if (logged.length === 0) return
  const messages = logged.map((args) => args.map((arg) => String(arg)).join(" "))
  throw new Error(`The story logged ${logged.length} console.error:\n${messages.join("\n")}`)
})
