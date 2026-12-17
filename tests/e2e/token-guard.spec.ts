import { type Page, expect, test } from "@playwright/test"

/**
 * A guarda de tokens do `UIProvider`, no navegador de verdade: com o CSS da
 * lib inteiro, nenhum aviso nos dois temas; um token redefinido pelo app
 * (`:root`, `.dark`, `body`) vira aviso com o nome dele.
 */

test.describe.configure({ timeout: 90_000 })

// A guarda só roda fora de produção, e o e2e do CI abre o Storybook
// estático, que é um build de produção: lá ela não existe, e estes testes
// não teriam o que ver. Eles rodam contra o dev server (`bun run test:e2e`).
test.skip(
  Boolean(process.env.STORYBOOK_STATIC),
  "a guarda de tokens só roda fora de produção, e o Storybook estático é de produção",
)

async function open(page: Page, theme?: "Escuro") {
  const warnings: string[] = []
  page.on("console", (message) => {
    if (message.type() === "warning" && message.text().includes("redefines tokens")) {
      warnings.push(message.text())
    }
  })
  await page.goto(
    `/iframe.html?id=overlays-uiprovider--default&viewMode=story${theme ? `&globals=theme:${theme}` : ""}`,
  )
  await page.waitForFunction(
    () =>
      document.body.classList.contains("sb-show-main") &&
      !document.body.classList.contains("sb-show-preparing-story") &&
      !!document.getElementById("storybook-root")?.firstChild,
    null,
    { timeout: 75_000 },
  )
  return warnings
}

/** Make the guard run again: it rechecks on each class change of <html>. */
async function retheme(page: Page) {
  await page.evaluate(() => {
    document.documentElement.classList.toggle("amf-token-guard-test")
  })
}

test("the library's own CSS raises no warning, light or dark", async ({ page }) => {
  for (const theme of [undefined, "Escuro"] as const) {
    const warnings = await open(page, theme)
    await retheme(page)
    await page.waitForTimeout(300)
    expect(warnings, theme ?? "Claro").toEqual([])
  }
})

test("a token redefined on :root is named", async ({ page }) => {
  const warnings = await open(page)
  await page.addStyleTag({ content: ":root { --primary: red; --app-header: 3rem; }" })
  await retheme(page)
  await expect.poll(() => warnings.join("\n")).toContain("--primary")
  expect(warnings.join("\n")).not.toContain("--app-header")
})

test("a token redefined for the dark theme, or on body, is named", async ({ page }) => {
  const warnings = await open(page)
  await page.addStyleTag({
    content: ".dark { --background: black; } body { --duration-fast: 0ms; }",
  })
  await page.evaluate(() => document.documentElement.classList.add("dark"))
  await expect.poll(() => warnings.join("\n")).toContain("--background")
  expect(warnings.join("\n")).toContain("--duration-fast")
})
