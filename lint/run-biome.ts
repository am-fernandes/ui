import { spawnSync } from "node:child_process"
import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"

const BIOME = path.join(__dirname, "..", "node_modules", "biome-2", "bin", "biome")

export function runBiomeLint(
  config: object,
  args: string[],
  cwd?: string,
): { output: string; status: number | null } {
  const configDir = mkdtempSync(path.join(tmpdir(), "amf-ui-lint-"))
  try {
    writeFileSync(path.join(configDir, "biome.json"), JSON.stringify(config))
    const run = spawnSync(
      process.execPath,
      [BIOME, "lint", `--config-path=${configDir}`, ...args],
      { cwd, encoding: "utf8", timeout: 120_000 },
    )
    return { output: `${run.stdout}${run.stderr}`, status: run.status }
  } finally {
    rmSync(configDir, { recursive: true, force: true })
  }
}
