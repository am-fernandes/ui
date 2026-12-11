import { expect, test } from "@playwright/test"

const story = (id: string) => `/iframe.html?id=${id}&viewMode=story`

/**
 * What the browser draws by itself, in the system's look: the accent of
 * native checkboxes, radios and sliders, the tap flash on phones and the
 * colours of an autofilled field.
 */
test.describe("Native UI in the system's look", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(story("primitives-button--default"))
    await page.locator("#storybook-root").getByRole("button").first().waitFor()
  })

  test("native checkboxes, radios and sliders take the primary colour, in both themes", async ({
    page,
  }) => {
    const read = () =>
      page.evaluate(() => {
        const probe = document.createElement("span")
        probe.style.color = "var(--primary)"
        document.body.append(probe)
        const primary = getComputedStyle(probe).color
        probe.remove()
        const box = document.createElement("input")
        box.type = "checkbox"
        document.body.append(box)
        const accent = getComputedStyle(box).accentColor
        box.remove()
        return { primary, accent }
      })
    const light = await read()
    expect(light.accent).toBe(light.primary)
    await page.evaluate(() => document.documentElement.classList.add("dark"))
    const dark = await read()
    expect(dark.accent).toBe(dark.primary)
    expect(dark.accent).not.toBe(light.accent)
  })

  test("a dark part of the page gives its native controls the dark accent", async ({ page }) => {
    const { primary, accent } = await page.evaluate(() => {
      const part = document.createElement("div")
      part.className = "dark"
      const box = document.createElement("input")
      box.type = "radio"
      const probe = document.createElement("span")
      probe.style.color = "var(--primary)"
      part.append(box, probe)
      document.body.append(part)
      const result = {
        primary: getComputedStyle(probe).color,
        accent: getComputedStyle(box).accentColor,
      }
      part.remove()
      return result
    })
    expect(accent).toBe(primary)
  })

  test("a tap flashes nothing", async ({ page }) => {
    const highlight = await page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("-webkit-tap-highlight-color"),
    )
    expect(highlight.replace(/\s/g, "")).toMatch(/^(transparent|rgba\(0,0,0,0\))$/)
  })

  // Autofill cannot be triggered from a test: the rule is checked in the
  // stylesheet the page loaded (the build keeps it, unlayered).
  test("an autofilled field keeps the field's surface and text", async ({ page }) => {
    const rules = await page.evaluate(() => {
      const found: Array<{ fill: string; transition: string }> = []
      for (const sheet of document.styleSheets) {
        let rules: CSSRuleList
        try {
          rules = sheet.cssRules
        } catch {
          continue
        }
        for (const r of rules) {
          // WebKit reads `:-webkit-autofill` back as the standard `:autofill`.
          if (r instanceof CSSStyleRule && /input:(-webkit-)?autofill/.test(r.selectorText)) {
            found.push({
              fill: r.style.getPropertyValue("-webkit-text-fill-color"),
              transition: r.style.getPropertyValue("transition"),
            })
          }
        }
      }
      return found
    })
    expect(rules.some((rule) => rule.fill.includes("--foreground"))).toBe(true)
    expect(rules.some((rule) => rule.transition.includes("600000s"))).toBe(true)
  })
})

test.describe("A submit the app starts itself", () => {
  test("requestSubmit() from code: the field takes the focus and shows the message, not a hidden spot", async ({
    page,
  }) => {
    await page.goto(story("form-integration-native-form--envio-pelo-codigo"))
    const root = page.locator("#storybook-root")
    await root.getByRole("button", { name: "Salvar pelo atalho" }).click()
    await expect(root.getByRole("alert")).toBeVisible()
    await expect(root.getByRole("combobox", { name: /Cidade/ })).toBeFocused()
    const focusedHidden = await page.evaluate(
      () => document.activeElement?.closest('[aria-hidden="true"]') !== null,
    )
    expect(focusedHidden).toBe(false)
    await expect(root.getByText("Enviado")).toHaveCount(0)
  })
})
