import { existsSync, readFileSync } from "node:fs"
import { dirname, join, relative } from "node:path"
import { describe, expect, it } from "vitest"

// A public module without "use client" is meant to render in a React Server
// Component. There React has no hooks and no `createContext`: a module that
// reaches one (itself or through an import that is not a client module)
// fails on import, before anything renders. `Breadcrumb` did, once it read
// the router link from a context; the barrel did, through the validation
// texts and the DataTable column helpers, each with a context beside it.
const root = join(__dirname, "..", "..")
const src = join(root, "src")
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
  exports: Record<string, string | { import?: string }>
}

const CLIENT_ONLY =
  /\b(?:React\.)?(?:createContext|useContext|useState|useEffect|useLayoutEffect|useRef|useReducer|useSyncExternalStore|useImperativeHandle|useTransition|useDeferredValue|useOptimistic|useActionState|useInsertionEffect)\s*[(<]/

const isClient = (source: string) =>
  /^(?:\s+|\/\/[^\n]*\n|\/\*[\s\S]*?\*\/)*(["'])use client\1/.test(source)

function resolve(from: string, specifier: string): string | null {
  const base = specifier.startsWith("@/")
    ? join(src, specifier.slice(2))
    : join(dirname(from), specifier)
  for (const candidate of [`${base}.ts`, `${base}.tsx`, join(base, "index.ts")]) {
    if (existsSync(candidate)) return candidate
  }
  return null
}

/**
 * Runtime imports and re-exports (not `import type`, not `export type`) of
 * the library's own modules.
 */
function imports(file: string, source: string): string[] {
  const found: string[] = []
  for (const match of source.matchAll(
    /^(?:import|export)\s+(?!type\s)[^;]*?from\s+"((?:\.{1,2}\/|@\/)[^"]+)"/gm,
  )) {
    const target = resolve(file, match[1] as string)
    if (target) found.push(target)
  }
  return found
}

/** The chain from `entry` to a module that needs the client, if any. */
function clientChain(entry: string): string[] | null {
  const seen = new Set<string>()
  const walk = (file: string, chain: string[]): string[] | null => {
    if (seen.has(file)) return null
    seen.add(file)
    const source = readFileSync(file, "utf8")
    if (isClient(source)) return null
    const here = [...chain, relative(root, file)]
    if (CLIENT_ONLY.test(source)) return here
    for (const next of imports(file, source)) {
      const found = walk(next, here)
      if (found) return found
    }
    return null
  }
  return walk(entry, [])
}

const serverEntries = Object.values(pkg.exports)
  .map((target) => (typeof target === "object" ? target.import : undefined))
  .filter((js): js is string => js?.endsWith(".js") === true)
  .map((js) => resolve(join(src, "index.ts"), js.replace("./dist/", "./").replace(/\.js$/, "")))
  .filter((file): file is string => file !== null && !isClient(readFileSync(file, "utf8")))
  .map((file) => relative(root, file))

describe("modules usable in a Server Component", () => {
  // `Badge` takes `icon` as a component: a function, which cannot cross from a
  // Server Component into a client one. It renders the icon on the server.
  it("are found (the barrel, lib helpers, Timeline, Badge)", () => {
    expect(serverEntries).toEqual(
      expect.arrayContaining([
        "src/index.ts",
        "src/lib/date.ts",
        "src/data/timeline.tsx",
        "src/primitives/badge.tsx",
      ]),
    )
  })

  it.each(serverEntries)("%s reaches no hook or context outside a client module", (entry) => {
    expect(clientChain(join(root, entry))).toBeNull()
  })
})
