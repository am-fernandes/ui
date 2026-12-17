/**
 * Imports every entry of the built package the way a React Server Component
 * does, and fails on the first that breaks.
 *
 *   node --conditions=react-server scripts/server-import.mjs [package dir]
 *
 * Under the `react-server` condition React has no `createContext` and no
 * hooks. The RSC bundler never runs a `"use client"` module on the server: it
 * swaps it for a reference. This script does the same with a load hook, so
 * what runs is exactly what a Server Component would run. A module of the
 * library that reaches a context at the top level, in a file of `dist`
 * without the directive, fails here with `createContext is not a function`.
 * It does not run in vitest: the condition and the hook are Node's.
 */
import { readFileSync } from "node:fs"
import { registerHooks } from "node:module"
import { join, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const packageDir = resolve(process.argv[2] ?? join(fileURLToPath(import.meta.url), "..", ".."))
const dist = `${pathToFileURL(join(packageDir, "dist")).href}/`

/** The names a client module exports, read from its `export { … }` lists. */
function exportedNames(source) {
  const names = new Set()
  for (const match of source.matchAll(/export\s*\{([^}]*)\}/g)) {
    for (const part of match[1].split(",")) {
      const name = part
        .trim()
        .split(/\s+as\s+/)
        .pop()
        ?.trim()
      if (name) names.add(name)
    }
  }
  return [...names]
}

let references = 0
registerHooks({
  load(url, context, nextLoad) {
    if (url.startsWith(dist) && url.endsWith(".js")) {
      const source = readFileSync(fileURLToPath(url), "utf8")
      if (/^\s*["']use client["']/.test(source)) {
        references += 1
        const body = exportedNames(source)
          .map((name) =>
            name === "default"
              ? "export default { $$typeof: 'client-reference' }"
              : `export const ${name} = { $$typeof: "client-reference", name: ${JSON.stringify(name)} }`,
          )
          .join("\n")
        return { format: "module", source: body, shortCircuit: true }
      }
    }
    return nextLoad(url, context)
  },
})

const React = await import("react")
if (typeof React.createContext === "function") {
  console.error("server-import: rode com `node --conditions=react-server`.")
  process.exit(1)
}

const pkg = JSON.parse(readFileSync(join(packageDir, "package.json"), "utf8"))
const failures = []
let entries = 0
for (const [subpath, target] of Object.entries(pkg.exports)) {
  const file = typeof target === "object" ? target.import : undefined
  if (!file?.endsWith(".js")) continue
  entries += 1
  try {
    await import(pathToFileURL(join(packageDir, file)).href)
  } catch (error) {
    failures.push(`${subpath}: ${String(error?.message ?? error).split("\n")[0]}`)
  }
}

// A helper of `src/lib` is a server module: it must arrive as itself.
const { formatDate } = await import(pathToFileURL(join(packageDir, "dist/lib/date.js")).href)
if (typeof formatDate !== "function")
  failures.push("./lib/date: formatDate chegou como referência de cliente")

// `Badge icon={CheckCircle2}`: the icon is a function, and a function cannot
// cross into a client component. `Badge` renders it on the server.
const { Badge } = await import(pathToFileURL(join(packageDir, "dist/primitives/badge.js")).href)
if (typeof Badge !== "function")
  failures.push("./badge: Badge chegou como referência de cliente (o `icon` não atravessa)")

if (failures.length > 0) {
  console.error(
    `server-import: ${failures.length} de ${entries} entradas quebram num Server Component:`,
  )
  for (const failure of failures) console.error(`  ${failure}`)
  process.exit(1)
}
console.log(
  `server-import: ${entries} entradas importam num Server Component (${references} módulos de cliente viram referência).`,
)
