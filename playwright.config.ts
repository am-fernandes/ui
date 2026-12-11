import { defineConfig, devices } from "@playwright/test"

/**
 * Playwright config for E2E tests against the running Storybook.
 *
 * Test layers:
 *   - `tests/e2e/`        — dedicated specs (focus traps, drag-and-drop, browser-only flows)
 *   - `@storybook/addon-vitest` (the `storybook` project in vitest.config.ts) — every story as a test
 *
 * Projects:
 *   - `chromium`         — Desktop Chrome; runs every spec EXCEPT the viewport-
 *                          specific ones (mobile/tablet).
 *   - `mobile-chromium`  — Pixel 5 (touch UA). Runs ONLY `mobile.spec.ts` —
 *                          desktop primitive/overlay tests are not scoped here
 *                          because touch UA changes hover/pointer semantics
 *                          (Tooltip no-hover, Popover trigger resolution, etc.).
 *   - `tablet-chromium`  — iPad (gen 7) viewport, Chromium engine. Runs only
 *                          `tablet.spec.ts`.
 *
 * Run with:
 *   bun run test:e2e             # CI mode (auto-starts Storybook); all projects
 *   bun run test:e2e:headed      # see browser
 *   bun run test:e2e:mobile      # mobile project only
 *   bun run test:e2e:tablet      # tablet project only
 */
/**
 * Storybook que os testes abrem. O padrão é o da porta 6006; para rodar contra
 * outra cópia do repositório (um worktree com o seu próprio Storybook), passe
 * `STORYBOOK_URL=http://localhost:6011 bun run test:e2e`.
 */
const storybookUrl = process.env.STORYBOOK_URL ?? "http://localhost:6006"
// CI's e2e job serves the built Storybook itself (`test:e2e:ci`): no dev
// server to start. It also leaves the screenshots to the visual job.
const staticStorybook = Boolean(process.env.STORYBOOK_STATIC)
const skipVisual = Boolean(process.env.E2E_SKIP_VISUAL)
const storybookPort = new URL(storybookUrl).port || "6006"
/** The desktop specs that also run on WebKit (the `webkit` project). */
const WEBKIT_SPECS =
  /(forms|form-integration|select|number-input|overlays|native-ui|primitives)\.spec\.ts$/

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // Two workers on CI's four-core runners: the suite has ~550 tests.
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI
    ? [["github"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],
  expect: {
    toHaveScreenshot: {
      // Generous tolerances + the system-font override in visual.spec.ts
      // are the price of running this suite without a paid service like
      // Percy / Chromatic. Chromium's sub-pixel positioning and font
      // hinting on Linux jitter slightly between runs even with KILL_ANIMATIONS
      // applied. The threshold is high enough to absorb that jitter but
      // still surfaces real structural drift (radius, density, focus rings,
      // contrast, layout shifts). When a baseline genuinely needs to be
      // updated, run `bun run test:visual:update` locally.
      // 0.02 = 2% pixel ratio. Scales with screenshot dimensions so the
      // tolerance stays sensible for both tiny inputs and large cards.
      // Locally-generated baselines and CI's Linux runner share the same
      // distro family but differ slightly in font hinting / sub-pixel
      // positioning, producing consistent ~1% diffs on text-heavy stories.
      maxDiffPixelRatio: 0.02,
      threshold: 0.5,
    },
  },
  use: {
    baseURL: storybookUrl,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
      // Desktop runs every spec EXCEPT the viewport-specific ones — those
      // assert mobile/tablet-only behaviors that would fail on desktop.
      testIgnore: skipVisual ? /(mobile|tablet|visual)\.spec\.ts$/ : /(mobile|tablet)\.spec\.ts$/,
    },
    {
      name: "mobile-chromium",
      use: { ...devices["Pixel 5"] },
      // ONLY mobile.spec.ts — running desktop primitive/overlay specs here
      // surfaces touch-UA behaviors (Tooltip won't show on hover, Popover
      // trigger resolves differently, Checkbox label tap fires both pointerdown
      // and click, etc.) that are documented as accepted behaviors, not bugs.
      testMatch: /mobile\.spec\.ts$/,
    },
    {
      // The iPad viewport, UA and touch on the Chromium engine; tablet-webkit
      // below runs the same spec on Safari's.
      name: "tablet-chromium",
      use: { ...devices["iPad (gen 7)"], defaultBrowserType: "chromium" },
      testMatch: /tablet\.spec\.ts$/,
    },
    // Safari's engine, where an iPhone or iPad user meets the lib: the specs
    // whose behaviour differs most between engines (native validation, focus,
    // overlays, pickers, touch).
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
      testMatch: WEBKIT_SPECS,
    },
    {
      name: "mobile-webkit",
      use: { ...devices["iPhone 13"] },
      testMatch: /mobile\.spec\.ts$/,
    },
    {
      name: "tablet-webkit",
      use: { ...devices["iPad (gen 7)"] },
      testMatch: /tablet\.spec\.ts$/,
    },
  ],
  webServer: staticStorybook
    ? undefined
    : {
        command: `bun run storybook -- --ci --quiet --port ${storybookPort}`,
        url: storybookUrl,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
        stdout: "ignore",
        stderr: "pipe",
      },
})
