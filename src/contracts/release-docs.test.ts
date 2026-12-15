import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

/**
 * The README (packed into the npm tarball, so it is the package's page) and
 * the Storybook changelog stay right after a release. `changeset version`
 * rewrites only CHANGELOG.md and package.json: a text that says "the next
 * release" or "not published yet" would still say it on the published
 * version's page.
 */
const root = join(__dirname, "..", "..")
const read = (file: string) => readFileSync(join(root, file), "utf8")

const STALE_AFTER_RELEASE =
  /próxim[oa] (?:release|versão)|a próxima é|ainda não publicad|quando o release for gerado/i

describe("release docs", () => {
  it.each(["README.md", "src/docs/Changelog.mdx", "src/docs/Migration1.mdx"])(
    "%s says nothing a release makes stale",
    (file) => {
      const stale = read(file)
        .split("\n")
        .filter((line) => STALE_AFTER_RELEASE.test(line))
      expect(stale).toEqual([])
    },
  )

  it("the changelog page lists the versions newest first", () => {
    const versions = [
      ...read("src/docs/Changelog.mdx").matchAll(/^## (\d+)\.(\d+)\.(\d+)\b/gm),
    ].map((m) => [Number(m[1]), Number(m[2]), Number(m[3])] as const)
    expect(versions.length).toBeGreaterThan(1)
    const compare = (a: readonly number[], b: readonly number[]) =>
      a[0]! - b[0]! || a[1]! - b[1]! || a[2]! - b[2]!
    const sorted = [...versions].sort((a, b) => compare(b, a))
    expect(versions.map((v) => v.join("."))).toEqual(sorted.map((v) => v.join(".")))
    expect(new Set(versions.map((v) => v.join("."))).size).toBe(versions.length)
  })
})
