import path from "node:path"
import { fileURLToPath } from "node:url"

import { storybookTest } from "@storybook/addon-vitest/vitest-plugin"
import react from "@vitejs/plugin-react"
import { playwright } from "@vitest/browser-playwright"
import { defineConfig } from "vitest/config"

const projectRoot = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(projectRoot, "src"),
    },
  },
  esbuild: {
    jsx: "automatic",
  },
  test: {
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary", "html"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/**/*.stories.tsx", "src/**/*.test.tsx", "src/docs/**", "src/index.ts"],
      reportsDirectory: "./coverage",
    },
    projects: [
      {
        // `bun run test`: the unit and contract tests, in jsdom.
        extends: true,
        test: {
          name: "unit",
          environment: "jsdom",
          globals: true,
          setupFiles: ["./vitest.setup.ts"],
          css: false,
          // Playwright specs use `@playwright/test`'s test.describe — vitest must not
          // pick them up. node_modules/dist are excluded by default.
          exclude: [
            "**/node_modules/**",
            "**/dist/**",
            "**/storybook-static/**",
            "tests/e2e/**",
            "docs/**",
            // Local agent workspace (worktrees, probes): not the library's tests.
            "**/.claude/**",
          ],
        },
      },
      {
        // `bun run test:storybook`: every story as a test, in a real Chromium.
        // It renders without a console error, its `play` passes and axe finds
        // no WCAG 2.1 AA violation, in the light theme and in the dark one
        // (see .storybook/preview.tsx and .storybook/vitest.setup.ts).
        extends: true,
        plugins: [storybookTest({ configDir: path.join(projectRoot, ".storybook") })],
        test: {
          name: "storybook",
          setupFiles: ["./.storybook/vitest.setup.ts"],
          // axe runs twice per story; an autoplaying video alone takes ~10s a pass.
          testTimeout: 30_000,
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
})
