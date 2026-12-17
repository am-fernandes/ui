import { readFileSync, readdirSync } from "node:fs"
import { join, relative } from "node:path"
import { describe, expect, it } from "vitest"

/**
 * What the docs say about the app lint holds in a real app.
 *
 * - A screen still to migrate is silenced with `// biome-ignore-all
 *   lint/plugin: <motivo>` on line 1. In a Next.js client screen line 1 is
 *   `"use client"`, and only comments may come before it; Biome refuses a
 *   file-wide suppression below it (`suppressions/incorrect`) and reports
 *   the screen anyway (lint/amf-ui.test.ts). So every text that teaches the
 *   comment says it goes above `"use client"`.
 * - The plugins and the documented `biome.json` need Biome 2.3: 2.2 fails to
 *   compile `amf-ui.grit` and rejects `css.parser.tailwindDirectives`. No
 *   text says "Biome 2" alone.
 */
const root = join(__dirname, "..", "..")
const skill = join(root, "skills/designing-with-amfernandesinc-ui")

function walk(dir: string, keep: (name: string) => boolean): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) return entry.name === "api" ? [] : walk(full, keep)
    return keep(entry.name) ? [full] : []
  })
}

const files = [
  ...walk(join(root, "src/docs"), (name) => name.endsWith(".mdx")),
  ...walk(skill, (name) => name.endsWith(".md")),
  ...walk(join(root, "lint"), (name) => name.endsWith(".grit")),
  ...walk(join(root, ".changeset"), (name) => name.endsWith(".md")),
  join(root, "README.md"),
  join(root, "CONTRIBUTING.md"),
].map((file) => ({ file: relative(root, file), text: readFileSync(file, "utf8") }))

/**
 * The units a reader takes in one go. The docs write a paragraph, a list item
 * and a table row on one line. A .grit file has comment paragraphs (up to a
 * blank `//` line) and code lines.
 */
function units(file: string, text: string): string[] {
  const lines = text.split("\n")
  if (!file.endsWith(".grit")) return lines
  const found: string[] = []
  let comment: string[] = []
  const close = () => {
    if (comment.length > 0) found.push(comment.join("\n"))
    comment = []
  }
  for (const line of lines) {
    if (/^\s*\/\/\s*$/.test(line)) close()
    else if (/^\s*\/\//.test(line)) comment.push(line)
    else {
      close()
      found.push(line)
    }
  }
  close()
  return found
}

describe("app lint docs", () => {
  // Not counting .changeset: `changeset version` moves the changesets into
  // the CHANGELOG, and the release PR (and main after it) has none.
  it("are found", () => {
    expect(files.filter(({ file }) => !file.startsWith(".changeset")).length).toBeGreaterThan(25)
  })

  it('every text that teaches biome-ignore-all puts it above "use client"', () => {
    const teaching = files.flatMap(({ file, text }) =>
      units(file, text)
        .filter((unit) => /biome-ignore-all lint\/plugin/.test(unit))
        .map((unit) => ({ file, unit })),
    )
    expect(teaching.length).toBeGreaterThan(5)
    const missing = teaching
      .filter(({ unit }) => !/antes do `?"?use client/.test(unit))
      .map(({ file, unit }) => `${file}: ${unit.slice(0, 120)}`)
    expect(missing).toEqual([])
  })

  it("no text says Biome 2 alone: the plugins need 2.3", () => {
    const loose = files.flatMap(({ file, text }) =>
      text
        .split("\n")
        .flatMap((line, index) =>
          /Biome 2(?![.\d])/.test(line) ? [`${file}:${index + 1}: ${line.slice(0, 120)}`] : [],
        ),
    )
    expect(loose).toEqual([])
  })

  it("the skill's links into its own references land on a heading", () => {
    const slug = (heading: string) =>
      heading
        .toLowerCase()
        .replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, "")
        .replace(/ /g, "-")
    const broken = files
      .filter(({ file }) => file.startsWith("skills/"))
      .flatMap(({ file, text }) =>
        [...text.matchAll(/\]\(((?:reference\/)?[\w-]+\.md)#([^)]+)\)/g)].flatMap(
          ([link, target, anchor]) => {
            const dir = file.includes("/reference/") ? join(root, file, "..") : skill
            const headings = readFileSync(join(dir, target as string), "utf8")
              .split("\n")
              .flatMap((line) => line.match(/^#{1,6} (.+)$/)?.[1] ?? [])
              .map(slug)
            return headings.includes(anchor as string) ? [] : [`${file}: ${link}`]
          },
        ),
      )
    expect(broken).toEqual([])
  })
})
