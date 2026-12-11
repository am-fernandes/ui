import { type Page, expect, test } from "@playwright/test"

/**
 * The docs pages follow the toolbar's Claro / Escuro, as the stories do
 * (`.storybook/docs-container.tsx`): the page, the props table and the code
 * take the lib's dark palette, and an MDX page with no story turns `dark` on
 * as well. The page's background is `--card` of each theme
 * (`.storybook/theme.ts`).
 */
const LIGHT_PAGE = "rgb(255, 255, 255)"
const DARK_PAGE = "rgb(22, 26, 30)"

const docs = (id: string, theme?: "Escuro") =>
  `/iframe.html?id=${id}&viewMode=docs${theme ? `&globals=theme:${theme}` : ""}`

async function expectTheme(page: Page, dark: boolean) {
  // The docs blocks load on demand: on the dev server, compiled the first time.
  await expect(page.locator(".sbdocs-wrapper")).toHaveCSS(
    "background-color",
    dark ? DARK_PAGE : LIGHT_PAGE,
    { timeout: 30_000 },
  )
  if (dark) await expect(page.locator("html")).toHaveClass(/\bdark\b/)
  else await expect(page.locator("html")).not.toHaveClass(/\bdark\b/)
}

test.describe("Storybook docs follow the toolbar's theme", () => {
  test("a component's page opened in the dark theme: page and examples", async ({ page }) => {
    await page.goto(docs("primitives-checkboxgroup--docs", "Escuro"))
    await expectTheme(page, true)
    // The text of the page is light on it, not the light theme's ink.
    await expect(page.locator(".sbdocs-content p").first()).toHaveCSS("color", "rgb(217, 221, 225)")
  })

  test("an MDX page with no story turns dark too; light is the default", async ({ page }) => {
    await page.goto(docs("getting-started--docs"))
    await expectTheme(page, false)
    await page.goto(docs("getting-started--docs", "Escuro"))
    await expectTheme(page, true)
  })

  test("the toolbar button repaints an open docs page, both ways", async ({ page }) => {
    test.slow()
    await page.goto("/?path=/docs/foundations-colors--docs")
    const frame = page.frameLocator("#storybook-preview-iframe")
    const wrapper = frame.locator(".sbdocs-wrapper")
    // The manager and the page load first (the dev server compiles the MDX).
    await expect(wrapper).toHaveCSS("background-color", LIGHT_PAGE, { timeout: 60_000 })
    const toggle = page.getByRole("button", { name: "Theme", exact: true })
    await toggle.click()
    await expect(wrapper).toHaveCSS("background-color", DARK_PAGE)
    await expect(frame.locator("html")).toHaveClass(/\bdark\b/)
    await toggle.click()
    await expect(wrapper).toHaveCSS("background-color", LIGHT_PAGE)
    await expect(frame.locator("html")).not.toHaveClass(/\bdark\b/)
  })
})
