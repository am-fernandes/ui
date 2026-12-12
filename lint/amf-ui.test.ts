import { spawnSync } from "node:child_process"
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { describe, expect, it } from "vitest"

/**
 * The app lint plugins (`lint/amf-ui.grit` for code, `lint/amf-ui-css.grit`
 * for CSS) on Biome 2, the version that runs GritQL plugins (the repo itself
 * lints with Biome 1.9). Every line of a fixture marked `erro` or `aviso` is
 * reported with that severity, and no other line is.
 */
// Biome 2, pinned in the lockfile as the `biome-2` devDependency: no
// download at test time.
const BIOME = path.join(__dirname, "..", "node_modules", "biome-2", "bin", "biome")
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
  const configDir = mkdtempSync(path.join(tmpdir(), "amf-ui-lint-"))
  writeFileSync(
    path.join(configDir, "biome.json"),
    JSON.stringify({
      plugins: [jsPlugin, cssPlugin],
      linter: { enabled: true, rules: { recommended: false } },
      formatter: { enabled: false },
      css: { parser: { tailwindDirectives: true } },
    }),
  )
  const run = spawnSync(
    process.execPath,
    [BIOME, "lint", `--config-path=${configDir}`, "--max-diagnostics=100", file],
    { encoding: "utf8", timeout: 120_000 },
  )
  const output = `${run.stdout}${run.stderr}`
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

  it("reports each marked line of the CSS fixture, and nothing else", () => {
    const fixture = path.join(fixtures, "app.css")
    const { output, found } = lint(fixture)
    expect(output, output).toContain("Checked 1 file")
    expect(found.error.sort((a, b) => a - b)).toEqual(expected(fixture, "erro"))
    expect(found.warn.sort((a, b) => a - b)).toEqual(expected(fixture, "aviso"))
  }, 150_000)

  it("covers every token the library defines: none can be redefined by the app", () => {
    const rule = readFileSync(cssPlugin, "utf8").match(/r"(--\(\?:[^"]+)"/)?.[1]
    expect(rule).toBeTruthy()
    const pattern = new RegExp(`^${(rule as string).replace("[\\s\\S]*", "")}`)
    const tokens = readFileSync(path.join(__dirname, "..", "src/styles/tokens.css"), "utf8")
    const names = [...new Set([...tokens.matchAll(/^\s+(--[a-z0-9-]+)\s*:/gm)].map((m) => m[1]))]
    expect(names.length).toBeGreaterThan(100)
    expect(names.filter((name) => !pattern.test(name as string))).toEqual([])
  })
})
