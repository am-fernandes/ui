import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

import * as lib from "../index"

/**
 * The i18n page lists every `labels` object of the library with its
 * `UIProvider` key, its type and how many keys it has. Someone who writes a
 * whole translation types every key: a count behind the code hides a key,
 * and a type error. The number of objects the docs and the skill state is
 * the number in the table, and the number the barrel exports.
 */
const root = join(__dirname, "..", "..")
const read = (file: string) => readFileSync(join(root, file), "utf8")
const page = read("src/docs/i18n.mdx")

const rows = [
  ...page.matchAll(/^\| (.+?) \| (`\w+`|— \(só a prop\)) \| `(\w+)Labels` \| (\d+) \|$/gm),
].map(([, component, key, name, count]) => ({
  component,
  key: key?.startsWith("`") ? key.slice(1, -1) : null,
  name: name as string,
  count: Number(count),
}))

const defaults = Object.keys(lib).filter((name) => /^default\w+Labels$/.test(name))

const providerKeys = [
  ...read("src/overlays/ui-provider.tsx")
    .match(/export interface UIProviderLabels \{([\s\S]*?)\n\}/)![1]!
    .matchAll(/^ {2}(\w+)\?:/gm),
].map((match) => match[1] as string)

describe("i18n docs", () => {
  it("list every labels object the barrel exports", () => {
    expect(rows.length).toBeGreaterThan(30)
    expect(rows.map(({ name }) => `default${name}Labels`).sort()).toEqual([...defaults].sort())
  })

  it("count each object's keys as the code has them", () => {
    const wrong = rows
      .map(({ name, count }) => {
        const value = (lib as Record<string, unknown>)[`default${name}Labels`] as object
        return { name, docs: count, code: Object.keys(value).length }
      })
      .filter(({ docs, code }) => docs !== code)
    expect(wrong).toEqual([])
  })

  it("give each object its UIProvider key", () => {
    const missing = rows.filter(({ key }) => key !== null && !providerKeys.includes(key))
    expect(missing).toEqual([])
  })

  it("state the number of objects the table has", () => {
    const stated = {
      "src/docs/i18n.mdx": /^(\d+) objetos de `labels`/m,
      "src/docs/GettingStarted.mdx": /\((\d+) objetos, `defaultXLabels`/,
      "src/docs/Hooks.mdx": /são \*\*(\d+) objetos\*\*/,
      "skills/designing-with-amfernandesinc-ui/SKILL.md": /, (\d+) ao todo\)/,
      "skills/designing-with-amfernandesinc-ui/reference/i18n.md": /^(\d+) objetos\./m,
    }
    const counts = Object.fromEntries(
      Object.entries(stated).map(([file, pattern]) => [
        file,
        Number(read(file).match(pattern)?.[1]),
      ]),
    )
    expect(counts).toEqual(
      Object.fromEntries(Object.keys(stated).map((file) => [file, rows.length])),
    )
    const skillRows = read("skills/designing-with-amfernandesinc-ui/reference/i18n.md").match(
      /^\| .+ \| `default\w+Labels` \|$/gm,
    )
    expect(skillRows?.length).toBe(rows.length)
  })
})
