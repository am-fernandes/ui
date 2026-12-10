import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

import * as barrel from "../index"

// Each component also has its own subpath (`@amfernandesinc/ui/primitives/button`).
// The type contract looks at the barrel; this keeps the subpaths from
// handing out more than it: an internal hook or context reached through
// `@amfernandesinc/ui/hooks/use-theme` is as public as one in the barrel.
const root = join(__dirname, "..", "..")
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
  exports: Record<string, string | { import?: string }>
}

const subpaths = Object.entries(pkg.exports)
  .map(([subpath, target]) => [subpath, typeof target === "object" ? target.import : undefined])
  .filter(
    (entry): entry is [string, string] => entry[0] !== "." && entry[1]?.endsWith(".js") === true,
  )
  .map(([subpath, js]) => [subpath, js.replace("./dist/", "../").replace(/\.js$/, "")] as const)

describe("package subpaths", () => {
  it("are found", () => {
    expect(subpaths.length).toBeGreaterThan(50)
  })

  it.each(subpaths)("%s exports only what the barrel exports", async (_, source) => {
    const module = (await import(/* @vite-ignore */ source)) as Record<string, unknown>
    const extra = Object.keys(module).filter((name) => !(name in barrel))
    expect(extra).toEqual([])
  })
})
