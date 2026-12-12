import { spawnSync } from "node:child_process"
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, it } from "vitest"

/**
 * The stories are the code the Storybook docs print ("Show code"): they are
 * written as an app writes, so they pass the app's own lint plugin
 * (`lint/amf-ui.grit`) with nothing left. Layout comes from `Stack`, `Inline`,
 * `Grid`; text from `Typography`; the room a story is shown in from
 * `.storybook/frame.tsx`. What an app brings from somewhere else (the
 * router's `Link`, a map, a widget of another library) is a named stand-in
 * from `.storybook/stand-ins.tsx`, as it is a named component in the app.
 * No story silences the plugin: a gap the lib leaves is fixed in the lib.
 */
const root = join(__dirname, "..", "..")
// Biome 2 (the repo lints with 1.9), pinned in the lockfile as the `biome-2`
// devDependency: no download at test time.
const BIOME = join(root, "node_modules", "biome-2", "bin", "biome")

describe("stories pass the app lint plugin", () => {
  it("no class, style, raw table, heading or link left in a story", () => {
    const configDir = mkdtempSync(join(tmpdir(), "amf-ui-stories-lint-"))
    writeFileSync(
      join(configDir, "biome.json"),
      JSON.stringify({
        plugins: [join(root, "lint", "amf-ui.grit")],
        linter: { enabled: true, rules: { recommended: false } },
        formatter: { enabled: false },
        files: { includes: ["**/*.stories.tsx"] },
      }),
    )
    const run = spawnSync(
      process.execPath,
      [BIOME, "lint", `--config-path=${configDir}`, "--max-diagnostics=none", "src"],
      { cwd: root, encoding: "utf8", timeout: 120_000 },
    )
    const output = `${run.stdout}${run.stderr}`
    const checked = Number(output.match(/Checked (\d+) files?/)?.[1] ?? 0)
    expect(checked, output.slice(-2000)).toBeGreaterThan(60)
    const found = [...output.matchAll(/^(src\/\S+\.stories\.tsx:\d+):\d+ plugin/gm)].map(
      (m) => m[1],
    )
    expect(found).toEqual([])
    // An error the pattern above does not read (another path format, a
    // plugin that fails to load) still fails the run.
    expect(run.status, output.slice(-2000)).toBe(0)
  }, 150_000)

  it("no story silences the plugin", () => {
    const stories = readdirSync(join(root, "src"), { recursive: true, encoding: "utf8" }).filter(
      (file) => file.endsWith(".stories.tsx"),
    )
    expect(stories.length).toBeGreaterThan(60)
    const silenced = stories.filter((file) =>
      // Also the file-wide (`-all`) and range (`-start`) forms.
      /biome-ignore(?:-all|-start)?\s+lint(?:\/plugin)?\s*:/.test(
        readFileSync(join(root, "src", file), "utf8"),
      ),
    )
    expect(silenced).toEqual([])
  })
})
