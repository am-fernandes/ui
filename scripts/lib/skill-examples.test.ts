import { readFileSync, readdirSync, statSync } from "node:fs"
import { join, relative } from "node:path"
import { describe, expect, it } from "vitest"

import { readPackage } from "./read-package"
import {
  NOT_LINTED,
  checkBlocks,
  extractBlocks,
  lintExamples,
  lintRefuses,
  unclosedFences,
} from "./skill-examples"

const root = join(__dirname, "..", "..")
const skillDir = join(root, "skills/designing-with-amfernandesinc-ui")

/** The guides: every .md of the skill except the generated API reference. */
function guides(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) return name === "api" ? [] : guides(full)
    return name.endsWith(".md") ? [full] : []
  })
}

describe("extractBlocks", () => {
  it("takes ts and tsx fences, keeps their line, and skips the ones marked wrong or unchecked", () => {
    const md = [
      "# t",
      "```tsx",
      'import { Button } from "@amfernandesinc/ui"',
      "```",
      "```css",
      "@import x;",
      "```",
      "```tsx",
      "// ❌ errado",
      "<Card><CardHeader/></Card>",
      "```",
      "  ```ts",
      "  const a = 1",
      "  ```",
      "```tsx",
      "// fora da verificação: usa next/link",
      'import Link from "next/link"',
      "```",
    ].join("\n")
    const blocks = extractBlocks(md, "x.md")
    expect(blocks.map((b) => [b.line, b.lang, b.code])).toEqual([
      [2, "tsx", 'import { Button } from "@amfernandesinc/ui"'],
      [12, "ts", "const a = 1"],
    ])
  })
})

describe("unclosedFences", () => {
  it("passes blocks that close, with backticks, tildes or a longer fence", () => {
    const md = ["```tsx", "a", "```", "~~~", "b", "~~~", "````md", "```", "````"].join("\n")
    expect(unclosedFences(md, "x.md")).toEqual([])
  })

  it("reports text after a closing fence, and a block that never closes", () => {
    const md = ["```tsx", "a", "``` Texto depois.", "", "Mais texto."].join("\n")
    expect(unclosedFences(md, "x.md")).toEqual([
      "x.md:3: text after the fence does not close the block",
      "x.md:1: the block opened here never closes",
    ])
  })
})

describe("lintExamples", () => {
  // What a line-by-line imitation of the plugin misses; the plugin does not.
  it("reports what the app lint plugin refuses, at the doc's line", () => {
    const blocks = [
      { file: "a.md", line: 10, code: "<button\n  onClick={copiar}\n>\n  Copiar\n</button>" },
      { file: "a.md", line: 20, code: '<Checkbox {...register("aceito")} />' },
      { file: "b.md", line: 3, code: "import { toast } from 'sonner'" },
      { file: "b.md", line: 7, code: 'import { Button } from "@amfernandesinc/ui/dist/button"' },
      { file: "b.md", line: 9, code: "import { clsx } from 'clsx'" },
      { file: "b.md", line: 12, code: "<Button onClick={salvar}>Salvar</Button>" },
    ]
    const found = lintExamples(root, blocks).map((problem) => problem.split(": ")[0])
    expect(found).toEqual(["a.md:11", "a.md:21", "b.md:4", "b.md:8", "b.md:10"])
  }, 150_000)

  it("also reads a fragment Biome cannot parse", () => {
    const blocks = [{ file: "c.md", line: 1, code: '<Inline />\n<Stack />\n<div className="x" />' }]
    expect(lintExamples(root, blocks).map((problem) => problem.split(": ")[0])).toEqual(["c.md:4"])
  }, 150_000)
})

describe("lintRefuses", () => {
  it.each([
    '<div className="flex">',
    "<div style={{ height: 320 }}>",
    'import { clsx } from "clsx"',
    "<table>",
    "<dl>",
    "<h2>Título</h2>",
    '<a href="/x">',
    "<button onClick={copy}>",
    '<input name="q" />',
    "<select>",
    "<textarea />",
  ])("refuses %s", (line) => expect(lintRefuses(line)).toBe(true))

  it.each([
    '<input type="hidden" name="id" value="1" />',
    "<Button onClick={copy}>Copiar</Button>",
    '<TextLink href="/ajuda">Ajuda</TextLink>',
    "<Avatar />",
    "<abbr>",
  ])("lets %s through", (line) => expect(lintRefuses(line)).toBe(false))
})

describe("skill examples", () => {
  it("every fenced block in the skill guides and the MDX pages closes", () => {
    const docs = join(root, "src/docs")
    const files = [
      ...guides(skillDir),
      ...readdirSync(docs)
        .filter((name) => name.endsWith(".mdx"))
        .map((name) => join(docs, name)),
    ]
    expect(files.length).toBeGreaterThan(20)
    const problems = files.flatMap((file) =>
      unclosedFences(readFileSync(file, "utf8"), relative(root, file)),
    )
    expect(problems).toEqual([])
  })

  // The plugin itself, as the app's CI runs it; the blocks left out of the
  // compilation (they need `next`, `react-router`…) are linted too.
  it("build screens with nothing the app lint refuses", () => {
    const blocks = guides(skillDir).flatMap((file) =>
      extractBlocks(readFileSync(file, "utf8"), relative(root, file), NOT_LINTED),
    )
    expect(blocks.length).toBeGreaterThan(40)
    expect(lintExamples(root, blocks)).toEqual([])
  }, 150_000)

  it("compile against the library (a wrong example is a wrong instruction)", () => {
    const pkg = readPackage(root)
    const blocks = guides(skillDir).flatMap((file) =>
      extractBlocks(readFileSync(file, "utf8"), relative(root, file)),
    )
    expect(blocks.length).toBeGreaterThan(40)
    expect(checkBlocks(root, blocks, pkg.exports)).toEqual([])
  }, 120_000)
})
