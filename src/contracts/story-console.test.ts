import { readFileSync, readdirSync } from "node:fs"
import { join, relative } from "node:path"
import { describe, expect, it } from "vitest"

import { LIB_WARNING, isLibWarning } from "../../.storybook/lib-warning"

/**
 * A story fails on a `console.error` and on a dev warning of the library
 * (.storybook/vitest.setup.ts): a story that misuses the lib is a story that
 * teaches the misuse. The setup tells the lib's warnings from React's and
 * Radix's by their start, `[Component] `; this keeps every warning of the
 * lib written that way, or the setup would let it through.
 */
const root = join(__dirname, "..", "..")
const src = join(root, "src")

/** Warnings that are not about misuse: the browser refused to store. */
const NOT_MISUSE = new Set(["src/hooks/use-theme.ts"])

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) return ["contracts", "docs"].includes(entry.name) ? [] : sources(full)
    return /\.tsx?$/.test(entry.name) && !/\.(test|stories)\.tsx?$/.test(entry.name) ? [full] : []
  })
}

describe("the lib's dev warnings fail a story", () => {
  it("every console.warn of the lib starts with [Component]", () => {
    const calls = sources(src).flatMap((file) =>
      [...readFileSync(file, "utf8").matchAll(/console\.warn\(\s*(["'`])([^"'`]*)/g)].map(
        (match) => ({ file: relative(root, file), start: match[2] ?? "" }),
      ),
    )
    expect(calls.length).toBeGreaterThan(20)
    const loose = calls
      .filter(({ file }) => !NOT_MISUSE.has(file))
      // A template that fills the name in (`[${component}] `) counts.
      .filter(({ start }) => !LIB_WARNING.test(start) && !/^\[\$\{\w+\}\] /.test(start))
      .map(({ file, start }) => `${file}: ${start.slice(0, 60)}`)
    expect(loose).toEqual([])
  })

  it.each([
    ["[Button] children must be text; elements were dropped."],
    ["[toast] description must be text; object was given and dropped."],
    ["[UIProvider] is nested inside another one"],
    ["[TitleTooltips] is already mounted: mount it once, at the root of the app."],
    ['[primaryAction] "Salvar" has no `onClick`, `href` or `form`: the click does nothing.'],
  ])("tells a lib warning: %s", (message) => {
    expect(isLibWarning([message])).toBe(true)
  })

  it.each([
    ["Warning: Missing `Description` or `aria-describedby={undefined}` for {DialogContent}."],
    ['Warning: Each child in a list should have a unique "key" prop.'],
    ["Não foi possível salvar a preferência de tema."],
    ["[vite] connected."],
    ["[hmr] Failed to reload /src/x.tsx."],
  ])("lets a warning of someone else through: %s", (message) => {
    expect(isLibWarning([message])).toBe(false)
  })

  it("reads only a message that starts the call", () => {
    expect(isLibWarning([new Error("[Button] x")])).toBe(false)
    expect(isLibWarning([])).toBe(false)
  })
})
