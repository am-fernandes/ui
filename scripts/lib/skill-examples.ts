/**
 * Compila os exemplos da skill contra o código da lib: cada bloco ```tsx ou
 * ```ts dos guias vira um módulo, com `@amfernandesinc/ui` (e cada subpath)
 * apontando para src/. Um exemplo que não compila é um exemplo errado. E
 * passa os exemplos pelo lint do app (`lintExamples`): um exemplo que o lint
 * recusa ensina o que o CI do app vai barrar.
 *
 * Ficam fora da compilação os blocos que começam com `// ❌` (o jeito
 * errado, de propósito) ou com `// fora da verificação: <motivo>` (dependem
 * de um pacote do app que este repositório não tem, como `next` ou
 * `react-router`). Do lint, só os `// ❌`.
 */
import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import ts from "typescript"

import { runBiomeLint } from "../../lint/run-biome"

/**
 * A line of an example the app lint (`lint/amf-ui.grit`) refuses, read line
 * by line: a class, a style, `cn` or a class helper (`clsx`,
 * `tailwind-merge`, `cva`), or an HTML element the library already draws (a
 * table, a description list, a heading, a link, a native control; a hidden
 * input stays free). `lintExamples` runs the plugin itself and uses this only
 * as a second look at a block Biome cannot parse.
 */
export function lintRefuses(line: string): boolean {
  if (/\b(?:className|style)=|\bcn\(/.test(line)) return true
  if (/from "(?:clsx|tailwind-merge|class-variance-authority)"/.test(line)) return true
  return (
    /<(?:table|dl|h[1-6]|a|button|select|textarea|input)[\s/>]/.test(line) &&
    !/type="hidden"/.test(line)
  )
}

export interface ExampleBlock {
  file: string
  /** Line of the opening fence, 1-based. */
  line: number
  lang: "ts" | "tsx"
  code: string
}

/** The marker of a block left out of the compilation. */
export const NOT_COMPILED = /^\/\/ (❌|fora da verificação:)/
/** The marker of a block left out of the lint: the wrong way, on purpose. */
export const NOT_LINTED = /^\/\/ ❌/

export function extractBlocks(
  markdown: string,
  file: string,
  skip: RegExp = NOT_COMPILED,
): ExampleBlock[] {
  const blocks: ExampleBlock[] = []
  const lines = markdown.split("\n")
  for (let i = 0; i < lines.length; i++) {
    const open = /^(\s*)```(tsx|ts)\s*$/.exec(lines[i] ?? "")
    if (!open) continue
    const indent = open[1]?.length ?? 0
    const body: string[] = []
    let j = i + 1
    while (j < lines.length && !/^\s*```\s*$/.test(lines[j] ?? "")) {
      body.push((lines[j] ?? "").slice(indent))
      j++
    }
    const first = body.find((l) => l.trim() !== "") ?? ""
    if (!skip.test(first.trim())) {
      blocks.push({ file, line: i + 1, lang: open[2] as "ts" | "tsx", code: body.join("\n") })
    }
    i = j
  }
  return blocks
}

/**
 * Code fences that do not close, in CommonMark terms: a fence opens with
 * three or more backticks or tildes (and an info string), and closes only on
 * a line of the same character, at least as long, with nothing after it. A
 * line like "``` text" inside a block does not close it, and the block runs
 * to the end of the file, hiding every example after it from the checks.
 */
export function unclosedFences(markdown: string, file: string): string[] {
  const problems: string[] = []
  let open: { line: number; fence: string } | null = null
  markdown.split("\n").forEach((text, index) => {
    const match = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(text)
    if (!match) return
    const [, fence = "", rest = ""] = match
    if (!open) {
      if (fence.startsWith("~") || !rest.includes("`")) open = { line: index + 1, fence }
      return
    }
    if (fence[0] !== open.fence[0] || fence.length < open.fence.length) return
    if (rest.trim() === "") {
      open = null
    } else {
      problems.push(`${file}:${index + 1}: text after the fence does not close the block`)
    }
  })
  if (open) {
    const { line } = open as { line: number }
    problems.push(`${file}:${line}: the block opened here never closes`)
  }
  return problems
}

/**
 * The examples through the app lint itself: `lint/amf-ui.grit` on Biome 2,
 * as the app's CI and the stories contract run it. Each block becomes a file
 * of one temporary folder, and Biome runs once. Biome still lints the tree it
 * recovers from a block it cannot parse (a JSX fragment with two roots, a
 * snippet with `…`); `lintRefuses` reads that block line by line as well.
 * Errors and warnings of the plugin count. Each problem is
 * `file:line: message`, at the line of the doc.
 */
export function lintExamples(
  root: string,
  blocks: { file: string; line: number; code: string; lang?: string }[],
): string[] {
  if (blocks.length === 0) return []
  const dir = mkdtempSync(path.join(tmpdir(), "amf-ui-examples-"))
  try {
    blocks.forEach((block, i) => {
      const ext = block.lang === "ts" ? "ts" : "tsx"
      writeFileSync(path.join(dir, `b${String(i).padStart(4, "0")}.${ext}`), block.code)
    })
    const { output } = runBiomeLint(
      {
        plugins: [path.join(root, "lint", "amf-ui.grit")],
        linter: { enabled: true, rules: { recommended: false } },
        formatter: { enabled: false },
      },
      ["--max-diagnostics=none", dir],
    )
    const checked = Number(output.match(/Checked (\d+) files?/)?.[1] ?? 0)
    if (/during loading of plugins/i.test(output) || checked !== blocks.length) {
      throw new Error(`Biome checked ${checked} of ${blocks.length} examples:\n${output}`)
    }

    // Keyed by the doc's line, so the fallback never repeats the plugin.
    const problems = new Map<string, { order: number; message: string }>()
    const unparsed = new Set<number>()
    // One chunk per diagnostic: its header line, then the message.
    for (const chunk of output.split(/\n(?=\S+:\d+:\d+ )/)) {
      const at = chunk.match(/\bb(\d{4})\.tsx?:(\d+):\d+ (plugin|parse)\b/)
      if (!at) continue
      const index = Number(at[1])
      const block = blocks[index]
      if (!block) continue
      if (at[3] === "parse") {
        unparsed.add(index)
        continue
      }
      const message = chunk.match(/^\s+[×!] (.+)$/m)?.[1] ?? "refused by lint/amf-ui.grit"
      const line = Number(at[2])
      problems.set(`${block.file}:${block.line + line}`, { order: index * 1e5 + line, message })
    }
    for (const index of unparsed) {
      const block = blocks[index] as (typeof blocks)[number]
      block.code.split("\n").forEach((line, i) => {
        const where = `${block.file}:${block.line + i + 1}`
        if (lintRefuses(line) && !problems.has(where)) {
          problems.set(where, { order: index * 1e5 + i + 1, message: line.trim() })
        }
      })
    }
    return [...problems]
      .sort(([, a], [, b]) => a.order - b.order)
      .map(([where, { message }]) => `${where}: ${message}`)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

/** `@amfernandesinc/ui/<subpath>` → its file in src/, from package.json `exports`. */
function pathsFor(exportsMap: Record<string, unknown>): Record<string, string[]> {
  const paths: Record<string, string[]> = { "@/*": ["./src/*"] }
  for (const [key, value] of Object.entries(exportsMap)) {
    if (typeof value !== "object" || value === null) continue
    const target = (value as { import?: string }).import
    if (!target?.endsWith(".js")) continue
    const source = target.replace(/^\.\/dist\//, "./src/").replace(/\.js$/, "")
    paths[key === "." ? "@amfernandesinc/ui" : `@amfernandesinc/ui/${key.slice(2)}`] = [source]
  }
  return paths
}

export function checkBlocks(
  root: string,
  blocks: ExampleBlock[],
  exportsMap: Record<string, unknown>,
): string[] {
  const config = ts.readConfigFile(path.join(root, "tsconfig.json"), ts.sys.readFile)
  const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root)
  const options: ts.CompilerOptions = {
    ...parsed.options,
    noEmit: true,
    jsx: ts.JsxEmit.ReactJSX,
    baseUrl: root,
    paths: pathsFor(exportsMap),
  }

  // Virtual files inside the repo, so node_modules resolves as for any app file.
  const dir = path.join(root, ".skill-examples")
  const virtual = new Map<string, ExampleBlock>()
  blocks.forEach((block, i) => {
    const name = `${path.basename(block.file, ".md")}-${String(i).padStart(3, "0")}.${block.lang}`
    virtual.set(path.join(dir, name), block)
  })

  const host = ts.createCompilerHost(options)
  const getSourceFile = host.getSourceFile.bind(host)
  host.getSourceFile = (fileName, languageVersion, onError, shouldCreate) => {
    const block = virtual.get(fileName)
    if (block) return ts.createSourceFile(fileName, block.code, languageVersion, true)
    return getSourceFile(fileName, languageVersion, onError, shouldCreate)
  }
  const fileExists = host.fileExists.bind(host)
  host.fileExists = (fileName) => virtual.has(fileName) || fileExists(fileName)
  const readFile = host.readFile.bind(host)
  host.readFile = (fileName) => virtual.get(fileName)?.code ?? readFile(fileName)

  const program = ts.createProgram({ rootNames: [...virtual.keys()], options, host })
  const problems: string[] = []
  for (const [fileName, block] of virtual) {
    const sourceFile = program.getSourceFile(fileName)
    if (!sourceFile) continue
    const diagnostics = [
      ...program.getSyntacticDiagnostics(sourceFile),
      ...program.getSemanticDiagnostics(sourceFile),
    ]
    for (const d of diagnostics) {
      const at = d.start != null ? sourceFile.getLineAndCharacterOfPosition(d.start).line : 0
      const message = ts.flattenDiagnosticMessageText(d.messageText, "\n")
      problems.push(`${block.file}:${block.line + 1 + at}: ${message}`)
    }
  }
  return problems
}
