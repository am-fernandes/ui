import { describe, expect, it, vi } from "vitest"

import { redRows } from "./_color-vision"

// The unit project runs with `css: false`, which empties `.css?raw` imports.
// The page reads the real file in Storybook, so the test does too.
vi.mock("../styles/tokens.css?raw", async () => {
  const { readFileSync } = await import("node:fs")
  return { default: readFileSync(`${process.cwd()}/src/styles/tokens.css`, "utf8") }
})

describe("Color Vision page", () => {
  it("draws the lib's own colours, read from both blocks of tokens.css", () => {
    const rows = redRows()
    const darkOnDark = rows.find((row) => row.label.includes("do tema escuro sobre"))
    expect(darkOnDark?.fg).toMatch(/^#[0-9a-f]{6}$/i)
    // The dark theme's background (grafite-950), not the light one nor a grey.
    const channels = [1, 3, 5].map((i) =>
      Number.parseInt(darkOnDark?.bg.slice(i, i + 2) ?? "ff", 16),
    )
    expect(Math.max(...channels)).toBeLessThan(0x30)
  })
})
