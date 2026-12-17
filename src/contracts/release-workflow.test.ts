import { readFileSync, readdirSync } from "node:fs"
import { join, relative } from "node:path"
import { describe, expect, it } from "vitest"

/**
 * The release publishes only what CI passed. `.github/workflows/release.yml`
 * runs when the CI of a push to main completes (`workflow_run`), only if it
 * ended in success, and checks out the commit CI tested: a push to main no
 * longer publishes in parallel with its own CI. The job that holds the npm
 * token has only the permissions it uses, and a third-party action runs at a
 * fixed commit, not at a tag its owner can move. CONTRIBUTING lists the jobs
 * that run.
 *
 * Read as text: the repo has no YAML parser, and these are the lines that
 * matter.
 */
const root = join(__dirname, "..", "..")
const read = (file: string) => readFileSync(join(root, file), "utf8")
const release = read(".github/workflows/release.yml")
const ci = read(".github/workflows/ci.yml")

/** A top-level block of a workflow (`on:`, `jobs:`…), up to the next key. */
function block(text: string, key: string): string {
  return text.match(new RegExp(`^${key}:\\n((?:[ #].*\\n|\\n)*)`, "m"))?.[1] ?? ""
}

function ymlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) return ymlFiles(full)
    return /\.ya?ml$/.test(entry.name) ? [full] : []
  })
}

/** The jobs of ci.yml, with the name GitHub shows for each. */
const ciJobs = [...block(ci, "jobs").matchAll(/^ {2}([\w-]+):\n {4}name: (.+)$/gm)].map(
  (m) => m[2]?.trim() as string,
)

const COUNT: Record<number, string> = {
  8: "Oito",
  9: "Nove",
  10: "Dez",
  11: "Onze",
  12: "Doze",
  13: "Treze",
}

describe("release workflow", () => {
  it("runs after main's CI completes, not on the push itself", () => {
    expect(ci).toMatch(/^name: CI$/m)
    const on = block(release, "on")
    expect(on).toMatch(/^ {2}workflow_run:$/m)
    expect(on).toMatch(/^ {4}workflows: \[CI\]$/m)
    expect(on).toMatch(/^ {4}types: \[completed\]$/m)
    expect(on).toMatch(/^ {4}branches: \[main\]$/m)
    expect(on).not.toMatch(/^ {2}(?:push|pull_request\w*):/m)
  })

  it("publishes only from a CI run of a push that ended in success", () => {
    const condition = release.match(/^ {4}if: (.+)$/m)?.[1] ?? ""
    expect(condition).toContain("github.event.workflow_run.conclusion == 'success'")
    expect(condition).toContain("github.event.workflow_run.event == 'push'")
  })

  it("checks out the commit CI tested, with the full history", () => {
    const checkout = release.slice(release.indexOf("actions/checkout@"))
    expect(checkout).toMatch(/^ {10}ref: \$\{\{ github\.event\.workflow_run\.head_sha \}\}$/m)
    expect(checkout).toMatch(/^ {10}fetch-depth: 0$/m)
  })

  // In `github-api` mode the action tags `github.sha` (main's tip when the
  // event fired), not the commit that was checked out and published.
  it("tags the published commit: the action stays in its git-cli mode", () => {
    expect(release).not.toMatch(/^\s+commitMode:/m)
  })

  it("asks only for the permissions it uses", () => {
    expect(release).toMatch(/^permissions: \{\}$/m)
    expect(release).not.toMatch(/id-token: write|packages: write/)
    expect(release).toMatch(/^ {6}contents: write\b/m)
    expect(release).toMatch(/^ {6}pull-requests: write\b/m)
  })

  // With `cancel-in-progress: true` for everything, a second merge cancels
  // the CI of the first, which then never gets its release run.
  it("main's CI runs are never cancelled by a later push", () => {
    const concurrency = block(ci, "concurrency")
    expect(concurrency).toMatch(
      /cancel-in-progress: \$\{\{ github\.event_name == 'pull_request' \}\}/,
    )
    expect(concurrency).toMatch(/group: .*github\.sha/)
  })

  it("runs third-party actions at a full commit, with the version beside it", () => {
    const files = ymlFiles(join(root, ".github"))
    expect(files.length).toBeGreaterThanOrEqual(4)
    const loose = files.flatMap((file) =>
      [...readFileSync(file, "utf8").matchAll(/^\s*(?:- )?uses: (\S+)(.*)$/gm)]
        .filter(([, action]) => !action?.startsWith("./") && !action?.startsWith("actions/"))
        .filter(
          ([, action, rest]) => !/@[0-9a-f]{40}$/.test(action ?? "") || !/^ # v\d/.test(rest ?? ""),
        )
        .map(([line]) => `${relative(root, file)}: ${line?.trim()}`),
    )
    expect(loose).toEqual([])
  })
})

describe("CONTRIBUTING lists the CI jobs", () => {
  const contributing = read("CONTRIBUTING.md")
  const section = contributing.slice(
    contributing.indexOf("### `.github/workflows/ci.yml`"),
    contributing.indexOf("### `.github/workflows/release.yml`"),
  )

  it("finds the jobs", () => {
    expect(ciJobs.length).toBeGreaterThanOrEqual(8)
  })

  it("each job by the name GitHub shows, and their count in words", () => {
    const rows = [...section.matchAll(/^\| \*\*(.+?)\*\* \|/gm)].map((m) => m[1])
    expect(rows).toEqual(ciJobs)
    expect(section).toContain(`${COUNT[ciJobs.length]} jobs`)
  })
})
