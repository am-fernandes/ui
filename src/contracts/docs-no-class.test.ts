import { readFileSync, readdirSync } from "node:fs"
import { join, relative } from "node:path"
import { describe, expect, it } from "vitest"

import { lintExamples } from "../../scripts/lib/skill-examples"

/**
 * The Storybook docs teach the app's code as the skill does: no example
 * builds a screen with what the app lint refuses (a class, a style, a raw
 * table, heading, link or control, `sonner` or `dist/` imports…), checked
 * with the plugin itself (`lint/amf-ui.grit`). A block that shows what not
 * to do says so (`❌`, "No lugar de", "antes"); the migration pages show the
 * old code on purpose and stay out.
 */
const root = join(__dirname, "..", "..")
const src = join(root, "src")
const SHOWS_THE_WRONG_WAY = /❌|No lugar de|no lugar de|[Aa]ntes\b/

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)],
  )
}

type Block = { file: string; line: number; lines: string[] }

/** Fenced tsx/jsx blocks of a markdown text, with the line each starts at. */
function fencedBlocks(file: string, text: string, offset = 0): Block[] {
  const blocks: Block[] = []
  const lines = text.split("\n")
  let open: Block | null = null
  lines.forEach((raw, index) => {
    const line = raw.trim()
    if (!open && /^```(?:tsx|jsx)\b/.test(line)) {
      open = { file, line: offset + index + 1, lines: [] }
    } else if (open && line.startsWith("```")) {
      blocks.push(open)
      open = null
    } else if (open) {
      open.lines.push(raw)
    }
  })
  return blocks
}

/**
 * The docs text of a story file: the string literals of its
 * `.join("\n")` arrays, one per line, unwrapped.
 */
function storyDocBlocks(file: string): Block[] {
  const lines = readFileSync(file, "utf8").split("\n")
  const unwrapped = lines.map((raw) => {
    const match = raw.match(/^\s*(["'`])(.*)\1,?\s*$/)
    return match ? (match[2] ?? "") : "\u0000"
  })
  return fencedBlocks(relative(root, file), unwrapped.join("\n"))
}

function offenders(blocks: Block[]) {
  return lintExamples(
    root,
    blocks
      .filter((block) => !block.lines.some((line) => SHOWS_THE_WRONG_WAY.test(line)))
      .map((block) => ({ file: block.file, line: block.line, code: block.lines.join("\n") })),
  )
}

describe("docs examples build screens with nothing the app lint refuses", () => {
  it("in the MDX pages (the migration pages show the old code on purpose)", () => {
    const pages = readdirSync(join(src, "docs"))
      .filter((name) => name.endsWith(".mdx") && !name.startsWith("Migration"))
      .map((name) => join(src, "docs", name))
    expect(pages.length).toBeGreaterThan(10)
    const blocks = pages.flatMap((file) =>
      fencedBlocks(relative(root, file), readFileSync(file, "utf8")),
    )
    expect(blocks.length).toBeGreaterThan(20)
    expect(offenders(blocks)).toEqual([])
  }, 150_000)

  it("in the code the stories' docs text shows", () => {
    const stories = walk(src).filter((file) => file.endsWith(".stories.tsx"))
    const blocks = stories.flatMap(storyDocBlocks)
    expect(blocks.length).toBeGreaterThan(30)
    expect(offenders(blocks)).toEqual([])
  }, 150_000)
})
