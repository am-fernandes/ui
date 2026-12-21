import { type Page, expect, test } from "@playwright/test"
import { expectNoA11yViolations } from "./a11y"

const story = (id: string) => `/iframe.html?id=${id}&viewMode=story`

// The first visit to a story compiles it in the dev server: on a cold server,
// with every worker asking at once, that can take most of a minute.
test.describe.configure({ timeout: 90_000 })

async function gotoStory(page: Page, id: string) {
  await page.goto(story(id))
  await page.waitForFunction(
    () =>
      document.body.classList.contains("sb-show-main") &&
      !document.body.classList.contains("sb-show-preparing-story") &&
      !!document.getElementById("storybook-root")?.firstChild,
    null,
    { timeout: 75_000 },
  )
}

/** How many distinct columns (left edges) and rows (top edges) the boxes make. */
async function shape(page: Page, region: string) {
  const boxes = await page
    .getByRole("region", { name: region })
    .locator('[data-slot="card"]')
    .evaluateAll((cards) => cards.map((card) => card.getBoundingClientRect()))
  const distinct = (values: number[]) => new Set(values.map((v) => Math.round(v))).size
  return { columns: distinct(boxes.map((b) => b.x)), rows: distinct(boxes.map((b) => b.y)) }
}

test.describe("Grid", () => {
  test("its columns follow its own width: 4, then 2 by 2, then 1", async ({ page }) => {
    await gotoStory(page, "primitives-grid--follows-its-own-width")
    await expect(page.getByRole("region", { name: "Estreito" })).toBeVisible()
    expect(await shape(page, "Largo")).toEqual({ columns: 4, rows: 1 })
    expect(await shape(page, "Médio")).toEqual({ columns: 2, rows: 2 })
    expect(await shape(page, "Estreito")).toEqual({ columns: 1, rows: 4 })
    await expectNoA11yViolations(page, "#storybook-root")
  })
})

test.describe("FilterBar", () => {
  test("puts the fields side by side at the lib's width, their boxes on one line", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await gotoStory(page, "forms-filterbar--leads")
    const bar = page.getByRole("region", { name: "Filtros" })
    const busca = await bar.getByRole("textbox", { name: "Buscar" }).boundingBox()
    const status = await bar.getByRole("combobox", { name: "Status" }).boundingBox()
    const limpar = await bar.getByRole("button", { name: "Limpar" }).boundingBox()
    if (!busca || !status || !limpar) throw new Error("no boxes")
    // Same row, the fields' boxes lined up at the bottom (the textbox sits
    // inside its 1px border; the Select's trigger is the box itself).
    const cells = bar.locator('[data-slot="filter-bar-fields"] > *')
    const first = await cells.nth(0).boundingBox()
    const second = await cells.nth(1).boundingBox()
    expect(
      Math.abs((first?.y ?? 0) + (first?.height ?? 0) - ((second?.y ?? 0) + (second?.height ?? 0))),
    ).toBeLessThan(1)
    expect(status.x).toBeGreaterThan(busca.x + busca.width)
    // The field's width is the lib's (224px), the button keeps its own.
    const field = await bar.locator('[data-slot="filter-bar-fields"] > *').first().boundingBox()
    expect(Math.round(field?.width ?? 0)).toBe(224)
    expect(limpar.width).toBeLessThan(120)
    // The period is one size up, and a whole period fits in its box.
    const period = bar.locator(
      '[data-slot="filter-bar-fields"] > :has([data-slot="date-range-picker"])',
    )
    expect(Math.round((await period.boundingBox())?.width ?? 0)).toBe(256)
    const cut = await period
      .locator("button span[id]")
      .first()
      .evaluate((span) => {
        span.textContent = "28/02/2026 — 31/12/2026"
        return span.scrollWidth > span.clientWidth
      })
    expect(cut).toBe(false)
    await expectNoA11yViolations(page, "#storybook-root")
  })

  test("a Button that opens a Popover keeps its own width and lines up like Limpar", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await gotoStory(page, "forms-filterbar--more-filters")
    const bar = page.getByRole("region", { name: "Filtros" })
    const more = await bar.getByRole("button", { name: "Mais filtros" }).boundingBox()
    const limpar = await bar.getByRole("button", { name: "Limpar" }).boundingBox()
    if (!more || !limpar) throw new Error("no boxes")
    expect(more.width).toBeLessThan(120)
    expect(Math.abs(more.y - limpar.y)).toBeLessThan(1)
    await expectNoA11yViolations(page, "#storybook-root")
  })

  test("on a phone each field takes the whole width", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await gotoStory(page, "forms-filterbar--leads")
    const bar = page.getByRole("region", { name: "Filtros" })
    const fields = page.locator('[data-slot="filter-bar-fields"]')
    const inner = await fields.boundingBox()
    const busca = await bar.locator('[data-slot="filter-bar-fields"] > *').first().boundingBox()
    expect(Math.abs((busca?.width ?? 0) - (inner?.width ?? 0))).toBeLessThan(1)
  })
})

test.describe("List", () => {
  test("in a Card padding none it loses its own box and lines up with the title", async ({
    page,
  }) => {
    await gotoStory(page, "data-list--clickable")
    const list = page.getByRole("list")
    expect(await list.evaluate((el) => getComputedStyle(el).borderTopWidth)).toBe("0px")
    const title = await page.getByRole("heading", { name: "Últimos leads" }).boundingBox()
    const first = await page.getByText("Ana Souza").boundingBox()
    expect(Math.abs((title?.x ?? 0) - (first?.x ?? 0))).toBeLessThan(1)
    // A row with href is a link, one with onSelect a button; Tab reaches both.
    await page.keyboard.press("Tab")
    await expect(page.getByRole("link", { name: /Ana Souza/ })).toBeFocused()
    await page.keyboard.press("Tab")
    await expect(page.getByRole("button", { name: /Bruno Lima/ })).toBeFocused()
    await expectNoA11yViolations(page, "#storybook-root")
  })

  test("on its own it has the box of a panel", async ({ page }) => {
    await gotoStory(page, "data-list--contratos")
    const list = page.getByRole("list", { name: "Contratos" })
    expect(await list.evaluate((el) => getComputedStyle(el).borderTopWidth)).toBe("1px")
    await expectNoA11yViolations(page, "#storybook-root")
  })
})

test.describe("Table, DescriptionList and KpiCard", () => {
  test("Table puts the money on the right edge", async ({ page }) => {
    await gotoStory(page, "data-table--parcelas")
    const table = page.getByRole("table", { name: "Parcelas da proposta" })
    const header = await table.getByRole("columnheader", { name: "Valor" }).boundingBox()
    const cell = await table.getByRole("cell", { name: "R$ 1.312,50" }).boundingBox()
    const value = await table.getByText("R$ 1.312,50").evaluate((el) => {
      const range = document.createRange()
      range.selectNodeContents(el)
      return range.getBoundingClientRect().right
    })
    // The digits end at the cell's padding, under the header's right edge.
    expect(Math.abs((cell?.x ?? 0) + (cell?.width ?? 0) - 12 - value)).toBeLessThan(1)
    expect(
      Math.abs((header?.x ?? 0) + (header?.width ?? 0) - ((cell?.x ?? 0) + (cell?.width ?? 0))),
    ).toBeLessThan(1)
    await expectNoA11yViolations(page, "#storybook-root")
  })

  test("DescriptionList in a card: two columns, the e-mail on a row of its own", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await gotoStory(page, "data-descriptionlist--in-a-card")
    const cpf = await page
      .getByRole("definition")
      .filter({ hasText: "123.456.789-09" })
      .boundingBox()
    const phone = await page.getByRole("definition").filter({ hasText: "98765-4321" }).boundingBox()
    const email = await page.getByRole("definition").filter({ hasText: "ana.souza" }).boundingBox()
    expect(Math.abs((cpf?.y ?? 0) - (phone?.y ?? 0))).toBeLessThan(1)
    expect(phone?.x ?? 0).toBeGreaterThan((cpf?.x ?? 0) + 100)
    expect(email?.y ?? 0).toBeGreaterThan((cpf?.y ?? 0) + 50)
    await expect(page.getByRole("definition").filter({ hasText: "—" })).toHaveCount(1)
    await expectNoA11yViolations(page, "#storybook-root")
  })

  test("KpiCard has no violations, with the trend named", async ({ page }) => {
    await gotoStory(page, "data-kpicard--default")
    await expect(page.getByRole("img", { name: /Vendas dos últimos 4 meses/ })).toBeVisible()
    await expectNoA11yViolations(page, "#storybook-root")
  })
})

test.describe("Sticky actions", () => {
  /** Where the bar is, and the box of the last field, in the viewport. */
  async function boxes(page: Page, bar: string, lastField: string) {
    const barBox = await page.getByRole("group", { name: bar, exact: true }).boundingBox()
    const fieldBox = await page.getByLabel(lastField, { exact: true }).boundingBox()
    if (!barBox || !fieldBox) throw new Error("no box")
    return { bar: barBox, field: fieldBox }
  }

  test("ButtonGroup sticky stays at the bottom of the screen, then settles under the last field", async ({
    page,
  }) => {
    await gotoStory(page, "primitives-buttongroup--sticky")
    const height = page.viewportSize()?.height ?? 0
    const top = await boxes(page, "Ações da proposta", "Responsável comercial")
    expect(top.field.y).toBeGreaterThan(height)
    expect(Math.abs(top.bar.y + top.bar.height - height)).toBeLessThan(1)

    // Opaque, with the page's colour: the fields scroll under it.
    const colours = await page
      .getByRole("group", { name: "Ações da proposta" })
      .evaluate((bar) => ({
        bar: getComputedStyle(bar).backgroundColor,
        page: getComputedStyle(document.body).backgroundColor,
      }))
    expect(colours.bar).not.toBe("rgba(0, 0, 0, 0)")
    expect(colours.bar).toBe(colours.page)

    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    const end = await boxes(page, "Ações da proposta", "Responsável comercial")
    expect(end.bar.y).toBeGreaterThanOrEqual(end.field.y + end.field.height)
    expect(end.bar.y + end.bar.height).toBeLessThan(height)
  })

  test("FormLayout stickyActions does the same inside a Card, in the card's colour", async ({
    page,
  }) => {
    await gotoStory(page, "forms-formlayout--sticky-actions")
    const height = page.viewportSize()?.height ?? 0
    const actions = page.locator('[data-slot="form-layout-actions"]')
    const box = await actions.boundingBox()
    if (!box) throw new Error("no box")
    expect(Math.abs(box.y + box.height - height)).toBeLessThan(1)
    const colours = await actions.evaluate((bar) => ({
      bar: getComputedStyle(bar).backgroundColor,
      card: getComputedStyle(bar.closest('[data-slot="card"]') as Element).backgroundColor,
    }))
    expect(colours.bar).toBe(colours.card)
  })
})
