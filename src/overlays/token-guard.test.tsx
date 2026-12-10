import { render } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"

import { overriddenTokens, resetTokenGuard, warnOverriddenTokens } from "./_internal/token-guard"
import { UIProvider } from "./ui-provider"

/** The shape tokens.css has: each token also declared on the probe. */
const LIBRARY = `
:root, [data-amf-token-probe] { --primary: oklch(0.5 0.2 250); --radius: 6px; }
.dark, .dark [data-amf-token-probe] { --primary: oklch(0.7 0.15 250); }
`

function addStyle(css: string) {
  const style = document.createElement("style")
  style.textContent = css
  document.head.append(style)
  return style
}

afterEach(() => {
  for (const style of document.head.querySelectorAll("style")) style.remove()
  document.documentElement.classList.remove("dark")
  resetTokenGuard()
  vi.restoreAllMocks()
})

describe("token guard (dev check of UIProvider)", () => {
  it("finds nothing when the app leaves the tokens alone, in either theme", () => {
    addStyle(LIBRARY)
    expect(overriddenTokens()).toEqual([])
    document.documentElement.classList.add("dark")
    expect(overriddenTokens()).toEqual([])
  })

  it("finds a token the app redefines on :root, and leaves no probe behind", () => {
    addStyle(LIBRARY)
    addStyle(":root { --primary: red; --app-header: 3rem; }")
    expect(overriddenTokens()).toEqual(["--primary"])
    expect(document.querySelector("[data-amf-token-probe]")).toBeNull()
  })

  it("finds a token the app redefines only for the dark theme", () => {
    addStyle(LIBRARY)
    addStyle(".dark { --primary: red; }")
    expect(overriddenTokens()).toEqual([])
    document.documentElement.classList.add("dark")
    expect(overriddenTokens()).toEqual(["--primary"])
  })

  it("does nothing without the library's CSS (unit tests, a broken setup)", () => {
    addStyle(":root { --primary: red; }")
    expect(overriddenTokens()).toEqual([])
  })

  it("warns once per token, naming it", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    addStyle(LIBRARY)
    addStyle(":root { --primary: red; --radius: 0; }")
    warnOverriddenTokens()
    warnOverriddenTokens()
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn.mock.calls[0]?.[0]).toMatch(/\[UIProvider\].*--primary, --radius.*amf-ui-css\.grit/)
  })

  it("runs from UIProvider on mount", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    addStyle(LIBRARY)
    addStyle(":root { --primary: red; }")
    render(
      <UIProvider theme={false} toaster={false} titleTooltips={false}>
        <p>app</p>
      </UIProvider>,
    )
    await vi.waitFor(() => expect(warn).toHaveBeenCalledWith(expect.stringMatching(/--primary/)))
  })
})
