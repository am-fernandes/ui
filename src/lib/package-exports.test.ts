import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

// Regressão: `date.ts` e `format.ts` são compilados para `dist/lib/`, mas não
// tinham entrada em `exports`, então `@amfernandesinc/ui/lib/date` não
// resolvia. Todo helper público de `src/lib` precisa do seu subpath.
const root = join(__dirname, "..", "..")
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
  exports: Record<string, unknown>
}

// `utils` (o `cn`) é da lib, não do app: a 0.10 tirou o subpath (`cn-private`).
const PRIVATE = new Set(["utils"])

const helpers = readdirSync(join(root, "src", "lib"))
  .filter((file) => /^[a-z][\w-]*\.ts$/.test(file) && !file.includes(".test."))
  .map((file) => file.replace(/\.ts$/, ""))
  .filter((name) => !PRIVATE.has(name))

describe("package.json: subpaths dos helpers", () => {
  it("encontra os helpers", () => {
    expect(helpers).toEqual(expect.arrayContaining(["brazil", "date", "format"]))
  })

  it("o cn não tem subpath", () => {
    expect(pkg.exports["./lib/utils"]).toBeUndefined()
  })

  it.each(helpers)("./lib/%s aponta para o arquivo compilado", (name) => {
    expect(pkg.exports[`./lib/${name}`]).toEqual({
      types: `./dist/lib/${name}.d.ts`,
      import: `./dist/lib/${name}.js`,
    })
  })
})
