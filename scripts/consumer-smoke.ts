#!/usr/bin/env bun
/**
 * The lib as an app receives it: packed with `npm pack`, installed from the
 * tarball in the apps of `tests/consumer/` (Vite and Next.js, Tailwind v4),
 * built, linted with the plugins the package ships, and opened in a browser.
 *
 * What it catches that the repo's own tests cannot: an `exports` entry that
 * points at nothing, a `.d.ts` that does not compile in a strict app, the
 * `@source` of `tokens.css` not reaching the classes in `dist/`, a component
 * without `"use client"` imported from a Server Component, a hydration
 * mismatch, a lint plugin missing from the tarball.
 *
 * Run via `bun run test:consumer` (builds the lib first). Set
 * `CONSUMER_KEEP=1` to keep the temporary folder.
 */
import { type ChildProcess, execFileSync, spawn } from "node:child_process"
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { type Browser, chromium } from "@playwright/test"

const ROOT = path.resolve(import.meta.dir, "..")
const APPS = path.join(ROOT, "tests", "consumer")

const failures: string[] = []
function check(ok: boolean, what: string) {
  console.log(`${ok ? "  ok  " : "  FAIL"} ${what}`)
  if (!ok) failures.push(what)
}

function run(cmd: string, args: string[], cwd: string, env: NodeJS.ProcessEnv = {}) {
  console.log(`$ ${cmd} ${args.join(" ")}  (${path.relative(ROOT, cwd) || "."})`)
  return execFileSync(cmd, args, {
    cwd,
    env: { ...process.env, ...env },
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    maxBuffer: 64 * 1024 * 1024,
  })
}

/** Exit code and output of a command that may fail on purpose. */
function attempt(cmd: string, args: string[], cwd: string) {
  try {
    return { code: 0, output: run(cmd, args, cwd) }
  } catch (error) {
    const e = error as { status?: number; stdout?: string; stderr?: string }
    return { code: e.status ?? 1, output: `${e.stdout ?? ""}${e.stderr ?? ""}` }
  }
}

function filesUnder(dir: string, suffix: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(suffix))
    .map((entry) => path.join(entry.parentPath, entry.name))
}

async function serve(cmd: string, args: string[], cwd: string, url: string): Promise<ChildProcess> {
  const server = spawn(cmd, args, { cwd, stdio: "ignore", detached: true })
  const start = Date.now()
  while (Date.now() - start < 60_000) {
    try {
      if ((await fetch(url)).ok) return server
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
  if (server.exitCode === null) stop(server)
  throw new Error(`${url} did not answer in 60s`)
}

function stop(server: ChildProcess) {
  if (server.pid) process.kill(-server.pid, "SIGTERM")
}

/** The page renders the lib styled, works, and logs no error. */
async function checkPage(browser: Browser, app: string, url: string) {
  const context = await browser.newContext()
  const page = await context.newPage()
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  await page.goto(url)

  const save = page.getByRole("button", { name: "Salvar" })
  await save.waitFor({ timeout: 15_000 })
  const button = await save.evaluate((el) => {
    const style = getComputedStyle(el)
    return {
      height: el.getBoundingClientRect().height,
      background: style.backgroundColor,
      radius: Number.parseFloat(style.borderTopLeftRadius),
      font: style.fontFamily,
    }
  })
  check(button.height === 40, `${app}: Button is 40px tall (got ${button.height})`)
  check(
    !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(button.background),
    `${app}: Button has its fill (${button.background})`,
  )
  check(button.radius > 0, `${app}: Button has rounded corners`)
  check(/Geist/.test(button.font), `${app}: text is in Geist (${button.font})`)

  await save.click()
  check(
    await page
      .getByText("Cliques: 1")
      .waitFor({ timeout: 5_000 })
      .then(() => true)
      .catch(() => false),
    `${app}: a click reaches the app's state`,
  )

  await page.getByRole("button", { name: "Abrir detalhes" }).click()
  const dialog = page.getByRole("dialog", { name: "Detalhes da proposta" })
  await dialog.waitFor({ timeout: 5_000 })
  await page.waitForTimeout(600)
  const box = await dialog.evaluate((el) => {
    const style = getComputedStyle(el)
    const rect = el.getBoundingClientRect()
    return {
      position: style.position,
      background: style.backgroundColor,
      radius: style.borderTopLeftRadius,
      offCentre: Math.abs(rect.left + rect.width / 2 - window.innerWidth / 2),
    }
  })
  check(box.position === "fixed", `${app}: Dialog is a fixed layer (${box.position})`)
  check(
    !/^(transparent|rgba\(0, 0, 0, 0\))$/.test(box.background),
    `${app}: Dialog has its surface (${box.background})`,
  )
  check(box.radius === "10px", `${app}: Dialog has the container radius (${box.radius})`)
  check(box.offCentre < 2, `${app}: Dialog is centred (${box.offCentre}px off)`)
  await page.keyboard.press("Escape")

  // The dark theme chosen before, applied before the first paint.
  await page.evaluate(() => localStorage.setItem("amf-ui:theme", "dark"))
  await page.reload()
  await save.waitFor({ timeout: 15_000 })
  check(
    await page.evaluate(() => document.documentElement.classList.contains("dark")),
    `${app}: the saved dark theme is on`,
  )
  check(
    errors.length === 0,
    `${app}: no error in the console${errors.length ? `: ${errors.join(" | ")}` : ""}`,
  )
  await context.close()
}

function lintApp(app: string, dir: string, source: string) {
  const good = attempt("npx", ["biome", "lint", source], dir)
  check(
    good.code === 0 && !/\bplugin\b/.test(good.output),
    `${app}: the app's own code passes the lint plugins${good.code ? `\n${good.output}` : ""}`,
  )
  const bad = attempt("npx", ["biome", "lint", "lint-bad"], dir)
  const refused = (bad.output.match(/^lint-bad\/\S+ plugin /gm) ?? []).length
  check(bad.code !== 0 && refused === 8, `${app}: lint-bad/ is refused 8 times (got ${refused})`)
}

function cssHasLibClasses(app: string, files: string[]) {
  const css = files.map((file) => readFileSync(file, "utf8")).join("\n")
  // Classes that exist only inside the lib's dist: the `@source` of tokens.css reached them.
  for (const name of ["rounded-container", "bg-popover"]) {
    check(css.includes(`.${name}`), `${app}: the CSS has .${name}, used only inside the lib`)
  }
}

async function main() {
  const work = mkdtempSync(path.join(tmpdir(), "amf-ui-consumer-"))
  console.log(`work dir: ${work}`)
  const browser = await chromium.launch()
  const servers: ChildProcess[] = []
  try {
    const packed = JSON.parse(
      run("npm", ["pack", "--json", "--pack-destination", work], ROOT),
    ) as Array<{ filename: string }>
    const tarball = path.join(work, packed[0]!.filename)

    for (const app of ["vite", "next"] as const) {
      const dir = path.join(work, app)
      cpSync(path.join(APPS, app), dir, { recursive: true })
      const manifest = JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8"))
      manifest.dependencies["@amfernandesinc/ui"] = `file:${tarball}`
      writeFileSync(path.join(dir, "package.json"), JSON.stringify(manifest, null, 2))
      run("npm", ["install", "--no-audit", "--no-fund"], dir)
      const build = attempt("npm", ["run", "build"], dir)
      check(build.code === 0, `${app}: builds${build.code ? `\n${build.output.slice(-3000)}` : ""}`)
      if (build.code !== 0) continue
      lintApp(app, dir, app === "vite" ? "src" : "app")
      if (app === "vite") {
        cssHasLibClasses(app, filesUnder(path.join(dir, "dist"), ".css"))
        const server = await serve(
          "npx",
          ["vite", "preview", "--port", "4310", "--strictPort"],
          dir,
          "http://localhost:4310/",
        )
        servers.push(server)
        await checkPage(browser, app, "http://localhost:4310/")
      } else {
        cssHasLibClasses(app, filesUnder(path.join(dir, ".next", "static"), ".css"))
        const html = await (async () => {
          const server = await serve(
            "npx",
            ["next", "start", "-p", "4320"],
            dir,
            "http://localhost:4320/",
          )
          servers.push(server)
          return (await fetch("http://localhost:4320/")).text()
        })()
        // Rendered on the server: the page's text is in the HTML.
        check(
          html.includes("Propostas") && html.includes("Salvar"),
          `${app}: the server renders the page`,
        )
        await checkPage(browser, app, "http://localhost:4320/")
      }
    }
  } finally {
    for (const server of servers) stop(server)
    await browser.close()
    if (process.env.CONSUMER_KEEP) console.log(`kept: ${work}`)
    else rmSync(work, { recursive: true, force: true })
  }
  if (failures.length > 0) {
    console.error(`\n${failures.length} check(s) failed`)
    process.exit(1)
  }
  console.log("\nthe packed lib works in both apps")
}

await main()
