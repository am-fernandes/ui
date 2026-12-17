import axe from "axe-core"

/** The rule set every story is held to: WCAG 2.1 levels A and AA. */
export const WCAG_21_AA_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]

interface A11yParameter {
  disable?: boolean
  test?: "off" | "todo" | "error"
  config?: axe.Spec
  options?: axe.RunOptions
}

interface AfterEachContext {
  parameters: { a11y?: A11yParameter }
  viewMode: string
}

/**
 * The same axe run as @storybook/addon-a11y's, once more with the dark theme
 * on: the tokens flip under `.dark`, so every text/background pair is
 * measured again. Only when Vitest runs the stories (`bun run
 * test:storybook`, or the test widget), never in a preview someone is using:
 * there it would flip the page to dark after each render.
 *
 * Transitions are switched off first, or axe would measure colours halfway
 * through the light-to-dark fade.
 */
export async function a11yDarkPass({ parameters, viewMode }: AfterEachContext): Promise<void> {
  if (import.meta.env.VITEST_STORYBOOK === undefined || viewMode !== "story") return
  const a11y = parameters.a11y
  if (a11y?.disable || a11y?.test === "off") return

  const root = document.documentElement
  if (root.classList.contains("dark")) return // already measured dark by the addon
  const style = document.createElement("style")
  style.textContent = "*,*::before,*::after{transition:none!important}"
  document.head.append(style)
  root.classList.add("dark")
  try {
    // The addon's pass runs on the same global axe, which refuses to run twice at once.
    const deadline = Date.now() + 10_000
    while ((axe as unknown as { _running?: boolean })._running) {
      if (Date.now() > deadline) {
        throw new Error("The dark theme pass could not start: axe was still running after 10s")
      }
      await new Promise((resolve) => setTimeout(resolve, 20))
    }
    axe.reset()
    // `region` is off as in the addon: a story is not a page with landmarks.
    axe.configure({
      ...a11y?.config,
      rules: [{ id: "region", enabled: false }, ...(a11y?.config?.rules ?? [])],
    })
    const result = await axe.run(
      {
        include: [document.body],
        exclude: [".sb-wrapper", "#storybook-docs", "#storybook-highlights-root"],
      },
      a11y?.options ?? {},
    )
    if (result.violations.length > 0) {
      const lines = result.violations.flatMap((violation) => [
        `- ${violation.id} (${violation.impact}): ${violation.help}`,
        ...violation.nodes.map((node) => `    ${node.target.join(" ")}`),
      ])
      throw new Error(`Accessibility violations in the dark theme:\n${lines.join("\n")}`)
    }
  } finally {
    root.classList.remove("dark")
    style.remove()
  }
}
