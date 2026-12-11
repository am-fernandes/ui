import { type Page, expect, test } from "@playwright/test"

// Every story and every docs page renders, without an error and without
// blocking the page. A
// story that hangs freezes the docs page for whoever opens it, and only the
// stories some other test visits would catch it. One did: Storybook's "Show
// code" serializes the JSX on every render, and `{...args}` (full of `fn()`
// spies) nested in a `List`'s `items` kept the page busy for good.

async function storyIds(page: Page): Promise<string[]> {
  const response = await page.request.get("/index.json")
  const { entries } = (await response.json()) as {
    entries: Record<string, { type: string; id: string }>
  }
  return Object.values(entries)
    .filter((entry) => entry.type === "story")
    .map((entry) => entry.id)
    .sort()
}

/** "ok", "error" (Storybook's error screen), "blocked" or "timeout". */
async function render(page: Page, id: string): Promise<string> {
  await page
    .goto(`/iframe.html?id=${id}&viewMode=story`, { waitUntil: "domcontentloaded" })
    .catch(() => {})
  const start = Date.now()
  while (Date.now() - start < 15_000) {
    const body = await Promise.race([
      page.evaluate(() => document.body.className).catch(() => ""),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 4_000)),
    ])
    if (body === null) return "blocked"
    if (body.includes("sb-show-errordisplay")) return "error"
    if (body.includes("sb-show-main") && !body.includes("sb-show-preparing-story")) return "ok"
    await page.waitForTimeout(250)
  }
  return "timeout"
}

const SHARDS = 6

for (let shard = 0; shard < SHARDS; shard++) {
  test(`every story renders (${shard + 1}/${SHARDS})`, async ({ context }) => {
    test.setTimeout(900_000)
    let page = await context.newPage()
    const ids = (await storyIds(page)).filter((_, index) => index % SHARDS === shard)
    expect(ids.length).toBeGreaterThan(50)
    const broken: string[] = []
    for (const id of ids) {
      const errors: string[] = []
      const onError = (error: Error) => errors.push(error.message.slice(0, 200))
      page.on("pageerror", onError)
      const state = await render(page, id)
      page.off("pageerror", onError)
      if (state !== "ok") broken.push(`${id}: ${state} ${errors.join(" | ")}`.trim())
      // A blocked page answers nothing more: go on in a fresh one.
      if (state === "blocked") {
        await page.close().catch(() => {})
        page = await context.newPage()
      }
    }
    expect(broken).toEqual([])
  })
}

// Every docs page (a component's autodocs and each MDX page) shows its
// content. A build once emitted `import(null)` in Storybook's DocsRenderer:
// every docs page came out blank, and no test opened one.
test("every docs page renders", async ({ page }) => {
  test.setTimeout(600_000)
  const response = await page.request.get("/index.json")
  const { entries } = (await response.json()) as {
    entries: Record<string, { type: string; id: string }>
  }
  const ids = Object.values(entries)
    .filter((entry) => entry.type === "docs")
    .map((entry) => entry.id)
    .sort()
  expect(ids.length).toBeGreaterThan(60)
  const broken: string[] = []
  for (const id of ids) {
    const errors: string[] = []
    const onError = (error: Error) => errors.push(error.message.slice(0, 200))
    page.on("pageerror", onError)
    await page.goto(`/iframe.html?id=${id}&viewMode=docs`, { waitUntil: "domcontentloaded" })
    const shown = await page
      .locator(".sbdocs-content")
      .first()
      .waitFor({ timeout: 15_000 })
      .then(() => true)
      .catch(() => false)
    page.off("pageerror", onError)
    if (!shown || errors.length > 0) broken.push(`${id}: ${errors.join(" | ") || "blank"}`)
  }
  expect(broken).toEqual([])
})
