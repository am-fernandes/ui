import { readFileSync, readdirSync } from "node:fs"
import { basename, join, relative } from "node:path"
import { describe, expect, it } from "vitest"

/**
 * A Server Component can render a client component of the lib only with
 * props React serializes. A component type is a function: `icon: Plus` from
 * a Server Component fails with "Functions cannot be passed directly to
 * Client Components". The docs that say the lib works from Server Components
 * (the skill's line, its Next.js section, the Getting Started FAQ) name
 * every client component that takes an icon as a component, so the app
 * renders that part from a client component of its own.
 */
const root = join(__dirname, "..", "..")
const read = (file: string) => readFileSync(join(root, file), "utf8")

/** A file whose public component has another name. */
const COMPONENT: Record<string, string> = {
  "src/navigation/_internal/app-shell-item.tsx": "AppShell",
}
/**
 * Made a server module in this release (fix "Badge com icon volta a
 * renderizar num Server Component"): `icon={Comp}` works there. Once that
 * lands, badge.tsx has no "use client" and this entry does nothing.
 */
const RENDERS_ON_THE_SERVER = new Set(["src/primitives/badge.tsx"])

function sources(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) return ["contracts", "docs"].includes(entry.name) ? [] : sources(full)
    return /\.tsx?$/.test(entry.name) && !/\.(test|stories)\.tsx?$/.test(entry.name) ? [full] : []
  })
}

const isClient = (source: string) =>
  /^["']use client["']/.test(source.replace(/^(?:\s+|\/\/.*\n|\/\*[\s\S]*?\*\/)*/, ""))

/** Client components with a prop of an exported type that is a component type. */
const takesComponent = sources(join(root, "src"))
  .map((file) => ({ file: relative(root, file), source: readFileSync(file, "utf8") }))
  .filter(({ file, source }) => isClient(source) && !RENDERS_ON_THE_SERVER.has(file))
  .filter(({ source }) => {
    const aliases = [...source.matchAll(/^type (\w+) = React\.ComponentType\b/gm)].map((m) => m[1])
    const types = ["React\\.ComponentType\\b", ...aliases.map((alias) => `${alias}\\b`)]
    const prop = new RegExp(`^\\s+\\w+\\??: (?:${types.join("|")})`, "m")
    return [...source.matchAll(/^export interface \w+[^{]*\{([\s\S]*?)^\}/gm)].some(([, body]) =>
      prop.test(body ?? ""),
    )
  })
  .map(
    ({ file }) =>
      COMPONENT[file] ??
      basename(file, ".tsx")
        .split("-")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(""),
  )
  .sort()

const docs = {
  skill: read("skills/designing-with-amfernandesinc-ui/SKILL.md")
    .split("\n")
    .find((line) => line.includes("Server Component")),
  nextSection: (() => {
    const text = read("skills/designing-with-amfernandesinc-ui/reference/setup-and-theming.md")
    const start = text.indexOf("## Next.js (App Router)")
    return text.slice(start, text.indexOf("\n## ", start + 1))
  })(),
  gettingStarted: read("src/docs/GettingStarted.mdx")
    .split("\n")
    .find((line) => line.startsWith("**Posso usar com Vite ou Next.js?**")),
}

describe("Server Component docs", () => {
  it("find the client components that take an icon as a component", () => {
    expect(takesComponent).toEqual(expect.arrayContaining(["AppShell", "DropdownMenu", "Tree"]))
  })

  it.each(Object.keys(docs))("%s names each of them", (where) => {
    const text = docs[where as keyof typeof docs] ?? ""
    expect(text).toContain("use client")
    expect(takesComponent.filter((name) => !text.includes(`\`${name}\``))).toEqual([])
  })
})
