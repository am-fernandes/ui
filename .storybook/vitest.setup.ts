import { afterEach, beforeEach } from "vitest"

import { isLibWarning } from "./lib-warning"

/**
 * Setup of the `storybook` Vitest project (vitest.config.ts): a story that
 * logs a `console.error` fails, as `--failOnConsole` did in the test-runner.
 * React reports a bad prop, a missing key or an update outside `act` there.
 * A story also fails on a dev warning of the lib (`console.warn` with
 * `[Component] …`, see ./lib-warning.ts): the lib warns when it is misused,
 * and a story that misuses it teaches the misuse. Other warnings (React's,
 * Radix's) still only print. Every message still goes to the console, so the
 * failure shows what was logged. A story that shows a warning on purpose
 * silences it in the story's `beforeEach`, not in `play`: the lib warns
 * while rendering, before `play` runs.
 * `beforeEach: () => { const spy = spyOn(console, "warn").mockImplementation(() => {}); return () => spy.mockRestore() }`
 *
 * Storybook's own annotations (.storybook/preview.tsx and the addons') are
 * applied by @storybook/addon-vitest: no `setProjectAnnotations` here.
 */
const originalError = console.error
const originalWarn = console.warn
let logged: unknown[][] = []

beforeEach(() => {
  logged = []
  console.error = (...args: unknown[]) => {
    logged.push(args)
    originalError(...args)
  }
  console.warn = (...args: unknown[]) => {
    if (isLibWarning(args)) logged.push(args)
    originalWarn(...args)
  }
})

afterEach(() => {
  console.error = originalError
  console.warn = originalWarn
  if (logged.length === 0) return
  const messages = logged.map((args) => args.map((arg) => String(arg)).join(" "))
  throw new Error(
    `The story logged ${logged.length} console.error or lib warning:\n${messages.join("\n")}`,
  )
})
