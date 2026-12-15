import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

/**
 * The setup CONTRIBUTING asks for runs the repo: the Node version is the
 * floor the test runner declares (Vitest 5 and Storybook 11 run on Node, and
 * Vitest refuses older ones), and the Bun version reads the text `bun.lock`
 * and is no newer than the one CI pins.
 */
const root = join(__dirname, "..", "..")
const read = (file: string) => readFileSync(join(root, file), "utf8")
const contributing = read("CONTRIBUTING.md")

const version = (text: string): number[] => text.split(".").map(Number)
const atLeast = (a: number[], b: number[]) =>
  (a[0] ?? 0) - (b[0] ?? 0) || (a[1] ?? 0) - (b[1] ?? 0) || (a[2] ?? 0) - (b[2] ?? 0)

describe("CONTRIBUTING setup", () => {
  it("asks for the Node the test runner needs", () => {
    const engines = JSON.parse(read("node_modules/vitest/package.json")).engines.node as string
    const floor = engines.match(/(\d+)\.(\d+)\.\d+/)
    expect(floor, engines).not.toBeNull()
    expect(contributing).toContain(`**Node ${floor?.[1]}.${floor?.[2]} ou mais novo`)
  })

  it("asks for a Bun that reads bun.lock and is no newer than CI's", () => {
    const stated = contributing.match(/\*\*Bun (\d+\.\d+) ou mais novo\*\*/)?.[1]
    expect(stated).toBeDefined()
    // The text lockfile came with Bun 1.2; `configVersion` is written by 1.3.
    const lockFloor = read("bun.lock").includes('"configVersion"') ? [1, 3] : [1, 2]
    const ci = read(".github/actions/setup/action.yml").match(/bun-version: ([\d.]+)/)?.[1]
    expect(ci).toBeDefined()
    expect(atLeast(version(stated as string), lockFloor)).toBeGreaterThanOrEqual(0)
    expect(atLeast(version(ci as string), version(stated as string))).toBeGreaterThanOrEqual(0)
  })
})
