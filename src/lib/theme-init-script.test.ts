import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { createTheme } from "../hooks/use-theme"
import { DEFAULT_THEME_STORAGE_KEY, themeInitScript } from "./theme-init-script"

const STORAGE_KEY = "app:theme"
const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)"

let systemPrefersDark = false

const isDarkApplied = () => document.documentElement.classList.contains("dark")

const runScript = (storageKey: string) => new Function(themeInitScript(storageKey))()

beforeEach(() => {
  window.localStorage.clear()
  document.documentElement.className = ""
  systemPrefersDark = false
  window.matchMedia = vi.fn((query: string) => ({
    matches: query === DARK_SCHEME_QUERY && systemPrefersDark,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe("themeInitScript", () => {
  it("aplica o escuro salvo antes da primeira pintura", () => {
    window.localStorage.setItem(STORAGE_KEY, "dark")

    runScript(STORAGE_KEY)

    expect(isDarkApplied()).toBe(true)
  })

  it("respeita o claro salvo mesmo com o sistema escuro", () => {
    systemPrefersDark = true
    window.localStorage.setItem(STORAGE_KEY, "light")

    runScript(STORAGE_KEY)

    expect(isDarkApplied()).toBe(false)
  })

  it("segue o sistema quando não há escolha salva", () => {
    systemPrefersDark = true

    runScript(STORAGE_KEY)

    expect(isDarkApplied()).toBe(true)
  })

  it("segue o sistema quando o armazenamento está bloqueado", () => {
    vi.spyOn(window.localStorage, "getItem").mockImplementation(() => {
      throw new DOMException("bloqueado", "SecurityError")
    })
    systemPrefersDark = true

    runScript(STORAGE_KEY)

    expect(isDarkApplied()).toBe(true)
  })

  it("lê a chave mesmo quando ela tem aspas", () => {
    const key = 'app"tema'
    window.localStorage.setItem(key, "dark")

    runScript(key)

    expect(isDarkApplied()).toBe(true)
  })

  it("usa a chave padrão quando o app não passa outra", () => {
    window.localStorage.setItem(DEFAULT_THEME_STORAGE_KEY, "dark")

    new Function(themeInitScript())()

    expect(isDarkApplied()).toBe(true)
  })

  it("não deixa a chave fechar a tag <script> da página", () => {
    expect(themeInitScript("</script><b>x")).not.toContain("</script>")
  })

  it.each([
    { saved: "light", systemDark: true },
    { saved: "dark", systemDark: false },
    { saved: "invalido", systemDark: true },
    { saved: null, systemDark: true },
    { saved: null, systemDark: false },
  ])(
    "aplica o mesmo tema que createTheme com salvo=$saved e sistema escuro=$systemDark",
    ({ saved, systemDark }) => {
      if (saved !== null) window.localStorage.setItem(STORAGE_KEY, saved)
      systemPrefersDark = systemDark

      runScript(STORAGE_KEY)
      const darkFromScript = isDarkApplied()

      document.documentElement.className = ""
      createTheme({ storageKey: STORAGE_KEY }).installTheme()

      expect(isDarkApplied()).toBe(darkFromScript)
    },
  )
})
