import { readFileSync, readdirSync, statSync } from "node:fs"
import { join, relative } from "node:path"
import { describe, expect, it } from "vitest"

// `<UIProvider labels>` holds the app's texts for every component. A
// component with a `labels` prop that does not read them would keep its
// pt-BR in an app that swapped the rest. `Timeline` renders on the server,
// where there is no context: its texts come only from its prop.
const SERVER_ONLY = new Set(["src/data/timeline.tsx"])
/** A part of `Calendar`, which hands it the labels it already merged. */
const CALENDAR_PART = "src/forms/calendar-quick-nav.tsx"

const root = join(__dirname, "..", "..")

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory())
      return name === "contracts" || name === "docs" ? [] : files(path)
    return /\.tsx?$/.test(name) && !/\.(test|stories)\.tsx?$/.test(name) ? [path] : []
  })
}

const withLabels = files(join(root, "src"))
  .map((path) => ({ path: relative(root, path), source: readFileSync(path, "utf8") }))
  .filter(({ path, source }) => /^\s+labels\?: /m.test(source) && !SERVER_ONLY.has(path))
  // Internal parts get the labels their component already merged.
  .filter(
    ({ path }) =>
      path !== "src/overlays/ui-provider.tsx" &&
      path !== CALENDAR_PART &&
      !path.includes("/_internal/"),
  )

const keys = [
  ...readFileSync(join(root, "src/overlays/ui-provider.tsx"), "utf8")
    .match(/export interface UIProviderLabels \{([\s\S]*?)\n\}/)![1]!
    .matchAll(/^ {2}(\w+)\?:/gm),
].map((match) => match[1] as string)

describe("app-wide labels", () => {
  it("are found", () => {
    expect(withLabels.length).toBeGreaterThan(25)
  })

  it.each(withLabels.map(({ path }) => path))("%s reads the UIProvider's texts", (path) => {
    const source = withLabels.find((file) => file.path === path)!.source
    expect(source).toMatch(/useLibraryLabels\("\w+"\)/)
  })

  it("every key read by a component is a key of UIProviderLabels", () => {
    const read = new Set(
      withLabels.flatMap(({ source }) =>
        [...source.matchAll(/useLibraryLabels\("(\w+)"\)/g)].map((match) => match[1] as string),
      ),
    )
    expect([...read].filter((key) => !keys.includes(key))).toEqual([])
  })
})
