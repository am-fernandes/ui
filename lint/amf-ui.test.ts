import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { describe, expect, it } from "vitest"
import { runBiomeLint } from "./run-biome"

/**
 * The app lint plugins (`lint/amf-ui.grit` for code, `lint/amf-ui-css.grit`
 * for CSS) on the `biome-2` devDependency (2.6). An app needs Biome 2.3 or
 * newer: 2.2 does not compile them (the repo itself lints with Biome 1.9).
 * Every line of a fixture marked `erro` or `aviso` is reported with that
 * severity, and no other line is.
 */
const jsPlugin = path.join(__dirname, "amf-ui.grit")
const cssPlugin = path.join(__dirname, "amf-ui-css.grit")
const fixtures = path.join(__dirname, "__fixtures__")

function expected(file: string, marker: string): number[] {
  return readFileSync(file, "utf8")
    .split("\n")
    .flatMap((line, index) =>
      new RegExp(`(//|\\{/\\*|/\\*) ${marker}\\b`).test(line) ? [index + 1] : [],
    )
}

function lint(file: string) {
  const { output } = runBiomeLint(
    {
      plugins: [jsPlugin, cssPlugin],
      linter: { enabled: true, rules: { recommended: false } },
      formatter: { enabled: false },
      css: { parser: { tailwindDirectives: true } },
    },
    ["--max-diagnostics=100", file],
  )
  const name = path.basename(file).replace(".", "\\.")
  const found = { error: [] as number[], warn: [] as number[] }
  // One block per diagnostic (plugin or parse), so a warning never takes
  // the `×` of the diagnostic printed after it.
  const blocks = output.split(new RegExp(`\\n(?=\\S+${name}:\\d+:\\d+ )`))
  for (const block of blocks) {
    const at = block.match(new RegExp(`${name}:(\\d+):\\d+ plugin`))
    if (!at) continue
    const line = Number(at[1])
    if (/\n\s+×/.test(block)) found.error.push(line)
    else if (/\n\s+!/.test(block)) found.warn.push(line)
  }
  return { output, found }
}

describe("app lint plugins (lint/amf-ui.grit, lint/amf-ui-css.grit)", () => {
  it("reports each marked line of the code fixture, and nothing else", () => {
    const fixture = path.join(fixtures, "app.tsx")
    const { output, found } = lint(fixture)
    expect(output, output).toContain("Checked 1 file")
    expect(found.error.sort((a, b) => a - b)).toEqual(expected(fixture, "erro"))
    expect(found.warn.sort((a, b) => a - b)).toEqual(expected(fixture, "aviso"))
  }, 150_000)

  it("a file marked biome-ignore-all, a screen still to migrate, is left out", () => {
    const fixture = path.join(fixtures, "legado.tsx")
    const { output, found } = lint(fixture)
    expect(output, output).toContain("Checked 1 file")
    expect(found).toEqual({ error: [], warn: [] })
  }, 150_000)

  // A Next.js client screen starts with "use client", and only comments may
  // come before it. Biome takes a file-wide suppression only at the start of
  // the file: the comment goes on line 1, above "use client".
  it('a client screen takes biome-ignore-all on line 1, above "use client"', () => {
    const fixture = path.join(fixtures, "legado-cliente.tsx")
    const { output, found } = lint(fixture)
    expect(output, output).toContain("Checked 1 file")
    expect(output).not.toContain("suppressions/incorrect")
    expect(found).toEqual({ error: [], warn: [] })
  }, 150_000)

  it('below "use client", biome-ignore-all is refused and the screen is reported', () => {
    const [comment, directive, ...rest] = readFileSync(
      path.join(fixtures, "legado-cliente.tsx"),
      "utf8",
    ).split("\n")
    const dir = mkdtempSync(path.join(tmpdir(), "amf-ui-lint-fixture-"))
    try {
      const file = path.join(dir, "abaixo.tsx")
      writeFileSync(file, [directive, comment, ...rest].join("\n"))
      const { output, found } = lint(file)
      expect(output, output).toContain("suppressions/incorrect")
      expect(found.error.length).toBeGreaterThan(0)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  }, 150_000)

  it("reports each marked line of the CSS fixture, and nothing else", () => {
    const fixture = path.join(fixtures, "app.css")
    const { output, found } = lint(fixture)
    expect(output, output).toContain("Checked 1 file")
    expect(found.error.sort((a, b) => a - b)).toEqual(expected(fixture, "erro"))
    expect(found.warn.sort((a, b) => a - b)).toEqual(expected(fixture, "aviso"))
  }, 150_000)

  // The plugin matches its regex against the whole declaration (GritQL
  // regexes are anchored), so the check here does the same: a name that only
  // starts like a token (`--sidebar-width`) is not one.
  const tokenRule = readFileSync(cssPlugin, "utf8").match(/r"(--\(\?:[^"]+)"/)?.[1]
  const redefines = (name: string) => new RegExp(`^(?:${tokenRule})$`).test(`${name}: 0`)

  it("the token check reads the rule as the plugin does", () => {
    expect(tokenRule).toBeTruthy()
    const css = readFileSync(path.join(fixtures, "app.css"), "utf8")
    const root = css.slice(css.indexOf(":root {"), css.indexOf("}", css.indexOf(":root {")))
    const declarations = [...root.matchAll(/^\s+(--[\w-]+):.*$/gm)]
    const refused = declarations.filter(([line]) => line.includes("/* erro */")).map((m) => m[1])
    const free = declarations.filter(([line]) => !line.includes("/* erro */")).map((m) => m[1])
    expect(free.length).toBeGreaterThan(5)
    expect(refused.filter((name) => !redefines(name as string))).toEqual([])
    expect(free.filter((name) => redefines(name as string))).toEqual([])
  })

  it("covers every token the library defines: none can be redefined by the app", () => {
    const tokens = readFileSync(path.join(__dirname, "..", "src/styles/tokens.css"), "utf8")
    const names = [...new Set([...tokens.matchAll(/^\s+(--[a-z0-9-]+)\s*:/gm)].map((m) => m[1]))]
    expect(names.length).toBeGreaterThan(100)
    expect(names.filter((name) => !redefines(name as string))).toEqual([])
  })
})
