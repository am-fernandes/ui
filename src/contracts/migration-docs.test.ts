import { existsSync, readFileSync, readdirSync } from "node:fs"
import path from "node:path"

import { describe, expect, it } from "vitest"

/**
 * Contract of the release notes: every change that asks work of an app is on
 * the migration page and in the agents' skill, not only as one loose line
 * among ~300 in the CHANGELOG.
 *
 * The current migration page is 0.9 → 1.0. The old 0.6 page stays as history.
 * A changeset that breaks says what to do with one of the markers below
 * (`**Como migrar:**`, `**Quebra:**`, `**Telas do app mudam:**`…). Each such
 * changeset is cited by name on the current migration page and in the skill.
 */

const root = path.join(__dirname, "..", "..")
const changesetDir = path.join(root, ".changeset")
const migration = readFileSync(path.join(root, "src/docs/Migration1.mdx"), "utf8")
const skill = readFileSync(
  path.join(root, "skills/designing-with-amfernandesinc-ui/reference/anti-patterns.md"),
  "utf8",
)

const MARKER =
  /\*\*(Quebra|Migração|Como migrar|Telas do app mudam)\b|\(quebra\)|mudança que quebra|Para migrar:/i

const changesets = existsSync(changesetDir)
  ? readdirSync(changesetDir)
      .filter((name) => name.endsWith(".md") && name !== "README.md")
      .map((name) => ({
        slug: name.replace(/\.md$/, ""),
        text: readFileSync(path.join(changesetDir, name), "utf8"),
      }))
  : []

/** What each breaking change is called in the skill's migration table. */
const SKILL_TERMS: Record<string, string> = {
  "opinionated-classname": "className",
  "toast-closed-options": "ToastAction",
  "input-text-types-only": "InputType",
  "closed-dom-attributes": "Atributos HTML numa lista fechada",
  "calendar-closed-props": "`Calendar` com props fechadas",
  "button-text-children": "ButtonText",
  "render-link-provider": "`renderLink` só no `UIProvider`",
  "empty-state-density": '`density="compact"` no `EmptyState`',
  "alert-dialog-tone": "`tone` no `AlertDialog`",
  "closed-sizes": "Tamanhos em escalas fechadas",
  "cn-private": "Sem `cn` na lib",
  "app-lint-sem-classe": "Lint do app sem classe",
  "closed-overlay-placement": "Proporção, distância e espera fechadas",
  "subpath-internals-server-modules": "Subpaths só com o que a raiz exporta",
  "sem-apis-obsoletas": "Sem APIs obsoletas",
  "lint-register-checkbox": "`register` em `Checkbox`/`Switch`",
  "scale-types": "Escalas sem `null`",
}

const SUMMARY = "0-migracao-1-0"

/**
 * The 1.0 changesets are still to be released. `changeset version` moves
 * them into the CHANGELOG, so the release PR (and main after it) has none:
 * what only a changeset holds is checked while this is true.
 */
const pending = changesets.some((c) => c.slug === SUMMARY)

describe("migration notes", () => {
  const breaking = changesets.filter(({ slug, text }) => slug !== SUMMARY && MARKER.test(text))

  it("every changeset that breaks is cited on the current migration page", () => {
    const missing = breaking
      .map(({ slug }) => slug)
      .filter((slug) => !migration.includes(`\`${slug}\``))
    expect(missing).toEqual([])
  })

  it("every changeset the current migration page cites exists", () => {
    if (!changesets.some((c) => c.slug === SUMMARY)) return
    const cited = [...migration.matchAll(/<br\/>`([a-z0-9-]+)`(?:, `([a-z0-9-]+)`)?/g)].flatMap(
      (match) => [match[1], match[2]].filter((slug): slug is string => slug != null),
    )
    expect(cited.length).toBeGreaterThan(0)
    const slugs = new Set(changesets.map((c) => c.slug))
    expect(cited.filter((slug) => !slugs.has(slug))).toEqual([])
  })

  it("every breaking change is in the agents' skill migration table", () => {
    const section = skill.slice(skill.indexOf("### Migrar de 0.9.x para 1.0"))
    const missing = Object.entries(SKILL_TERMS)
      .filter(([, term]) => !section.includes(term))
      .map(([slug, term]) => `${slug}: ${term}`)
    expect(missing).toEqual([])
    // A breaking changeset with no row in the skill is a new one to add here.
    const unmapped = breaking.map(({ slug }) => slug).filter((slug) => !(slug in SKILL_TERMS))
    expect(unmapped).toEqual([])
  })

  // CONTRIBUTING: `major` for what breaks an app. A breaking change filed as
  // minor lands under "Minor Changes" in the CHANGELOG.
  it("every changeset that breaks is a major", () => {
    const notMajor = breaking
      .filter(({ text }) => !text.includes('"@amfernandesinc/ui": major'))
      .map(({ slug }) => slug)
    expect(notMajor).toEqual([])
  })

  // "Deixa de aceitar" is a break in other words: without a marker it lands
  // under Minor Changes and off the migration page (`scale-types` did).
  it("a changeset that takes a value away carries a marker", () => {
    const unmarked = changesets
      .filter(({ slug }) => slug !== SUMMARY)
      .filter(({ text }) => /deixa(?:m)? de aceitar|não aceita(?:m)? mais/.test(text))
      .filter(({ text }) => !MARKER.test(text))
      .map(({ slug }) => slug)
    expect(unmarked).toEqual([])
  })

  // Breaks filed inside another entry, or as a behaviour change, that the
  // marker alone does not bring to the page.
  it("the breaks inside other entries are on the page and in the skill", () => {
    const row = (text: string, start: string) =>
      text.split("\n").find((line) => line.startsWith(start)) ?? ""
    const closedDom = changesets.find((c) => c.slug === "closed-dom-attributes")?.text ?? ""
    const quebra = closedDom.slice(closedDom.indexOf("**Quebra:**"))
    const checks = {
      // The overlays' `contentProps` went from every div attribute to the list.
      ...(pending ? { changeset: quebra.includes("`contentProps`") } : {}),
      page: row(migration, "| **Atributos HTML numa lista fechada**").includes("`contentProps`"),
      skill: row(skill, "| Atributos HTML numa lista fechada |").includes("`contentProps`"),
      // `dateColumn`/`formattedColumn` swapped `className` for `tone` and `mono`.
      ...(pending
        ? {
            columnsChangeset: /`dateColumn`[^\n]*`tone`/.test(
              changesets.find((c) => c.slug === "opinionated-classname")?.text ?? "",
            ),
          }
        : {}),
      columnsPage: /`dateColumn`[^\n]*`tone`/.test(
        row(migration, "| **Sem escape hatch de estilo**"),
      ),
      columnsSkill: /`dateColumn`[^\n]*`tone`/.test(row(skill, "| Sem `className`")),
      // A toast with `dismissible: false` no longer goes away after 4 s.
      toast: migration.includes("<br/>`toast-not-dismissible`"),
    }
    expect(
      Object.entries(checks)
        .filter(([, ok]) => !ok)
        .map(([check]) => check),
    ).toEqual([])
  })

  // `pageIndicator` took the page index from 0; `pageOf` takes the page from
  // 1. Both are `(number, number) => string`, so tsc accepts the old function
  // moved as it was, and page 1 then reads "Página 2 de 3". A rename alone
  // would teach that bug.
  it("pageIndicator → pageOf says the page now starts at 1", () => {
    const startsAtOne = /pageOf[^|\n]*a partir de 1/
    const texts = {
      migration: migration.split("\n").find((line) => line.includes("`sem-apis-obsoletas`")),
      ...(pending
        ? { changeset: changesets.find((c) => c.slug === "sem-apis-obsoletas")?.text }
        : {}),
      skill: skill.split("\n").find((line) => line.startsWith("| Sem APIs obsoletas |")),
    }
    expect(
      Object.entries(texts)
        .filter(([, text]) => !startsAtOne.test(text ?? ""))
        .map(([where]) => where),
    ).toEqual([])
  })

  it("the release opens with the summary (the major changeset, sorted first)", () => {
    const first = changesets.map((c) => c.slug).sort()[0]
    const summary = changesets.find((c) => c.slug === SUMMARY)
    if (!summary) return
    expect(first).toBe(SUMMARY)
    expect(summary.text).toContain('"@amfernandesinc/ui": major')
    expect(summary.text).toContain("Migração 1.0")
  })
})
