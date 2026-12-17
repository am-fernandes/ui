import { act, renderHook } from "@testing-library/react"
import * as React from "react"
import { renderToString } from "react-dom/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { DEFAULT_THEME_STORAGE_KEY, createTheme, defaultTheme } from "./use-theme"

const STORAGE_KEY = "app:theme"
const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)"

let systemPrefersDark = false
let schemeChangeListeners: Array<() => void> = []

const isDarkApplied = () => document.documentElement.classList.contains("dark")

beforeEach(() => {
  window.localStorage.clear()
  document.documentElement.className = ""
  systemPrefersDark = false
  schemeChangeListeners = []
  window.matchMedia = vi.fn((query: string) => ({
    matches: query === DARK_SCHEME_QUERY && systemPrefersDark,
    media: query,
    addEventListener: (_event: string, listener: () => void) =>
      schemeChangeListeners.push(listener),
    removeEventListener: (_event: string, listener: () => void) => {
      schemeChangeListeners = schemeChangeListeners.filter((current) => current !== listener)
    },
  })) as unknown as typeof window.matchMedia
})

afterEach(() => {
  vi.restoreAllMocks()
})

describe("createTheme", () => {
  it("aplica o escuro quando a preferência salva é dark", () => {
    window.localStorage.setItem(STORAGE_KEY, "dark")

    createTheme({ storageKey: STORAGE_KEY }).installTheme()

    expect(isDarkApplied()).toBe(true)
  })

  it("não aplica o escuro quando a preferência salva é light, mesmo com o sistema escuro", () => {
    systemPrefersDark = true
    window.localStorage.setItem(STORAGE_KEY, "light")

    createTheme({ storageKey: STORAGE_KEY }).installTheme()

    expect(isDarkApplied()).toBe(false)
  })

  it("segue o sistema quando não há preferência salva", () => {
    systemPrefersDark = true

    createTheme({ storageKey: STORAGE_KEY }).installTheme()

    expect(isDarkApplied()).toBe(true)
  })

  it("acompanha a mudança do sistema enquanto não há escolha salva", () => {
    const theme = createTheme({ storageKey: STORAGE_KEY })
    theme.installTheme()

    systemPrefersDark = true
    for (const listener of schemeChangeListeners) listener()

    expect(isDarkApplied()).toBe(true)
  })

  it("mantém a escolha manual quando o sistema muda com o armazenamento bloqueado", () => {
    vi.spyOn(window.localStorage, "getItem").mockImplementation(() => {
      throw new DOMException("bloqueado", "SecurityError")
    })
    vi.spyOn(window.localStorage, "setItem").mockImplementation(() => {
      throw new DOMException("bloqueado", "SecurityError")
    })
    vi.spyOn(console, "warn").mockImplementation(() => {})
    const theme = createTheme({ storageKey: STORAGE_KEY })
    theme.installTheme()

    theme.toggleTheme()
    systemPrefersDark = true
    for (const listener of schemeChangeListeners) listener()
    systemPrefersDark = false
    for (const listener of schemeChangeListeners) listener()

    expect(isDarkApplied()).toBe(true)
  })

  it("alterna entre claro e escuro e guarda a escolha na chave informada", () => {
    const theme = createTheme({ storageKey: STORAGE_KEY })
    theme.installTheme()

    theme.toggleTheme()
    expect(isDarkApplied()).toBe(true)
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe("dark")

    theme.toggleTheme()
    expect(isDarkApplied()).toBe(false)
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe("light")
  })

  it("não quebra quando a leitura do armazenamento é bloqueada e segue o sistema", () => {
    vi.spyOn(window.localStorage, "getItem").mockImplementation(() => {
      throw new DOMException("bloqueado", "SecurityError")
    })
    systemPrefersDark = true

    const theme = createTheme({ storageKey: STORAGE_KEY })

    expect(() => theme.installTheme()).not.toThrow()
    expect(isDarkApplied()).toBe(true)
  })

  it("mantém a troca quando a escrita é bloqueada, avisando no console", () => {
    vi.spyOn(window.localStorage, "setItem").mockImplementation(() => {
      throw new DOMException("bloqueado", "SecurityError")
    })
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const theme = createTheme({ storageKey: STORAGE_KEY })
    theme.installTheme()

    expect(() => theme.toggleTheme()).not.toThrow()
    expect(isDarkApplied()).toBe(true)
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it("useIsDark acompanha a alternância", () => {
    const theme = createTheme({ storageKey: STORAGE_KEY })
    theme.installTheme()
    const { result } = renderHook(() => theme.useIsDark())

    expect(result.current).toBe(false)

    act(() => theme.toggleTheme())

    expect(result.current).toBe(true)
  })

  it("setPreference guarda a escolha na chave informada e aplica o tema dela", () => {
    const theme = createTheme({ storageKey: STORAGE_KEY })
    theme.installTheme()

    theme.setPreference("dark")
    expect(isDarkApplied()).toBe(true)
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe("dark")

    theme.setPreference("light")
    expect(isDarkApplied()).toBe(false)
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe("light")
  })

  it("setPreference com system volta a seguir o sistema", () => {
    systemPrefersDark = true
    const theme = createTheme({ storageKey: STORAGE_KEY })
    theme.installTheme()
    theme.setPreference("light")
    expect(isDarkApplied()).toBe(false)

    theme.setPreference("system")

    expect(isDarkApplied()).toBe(true)
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe("system")
  })

  it("usePreference reflete a preferência escolhida", () => {
    const theme = createTheme({ storageKey: STORAGE_KEY })
    theme.installTheme()
    const { result } = renderHook(() => theme.usePreference())

    expect(result.current).toBe("system")

    act(() => theme.setPreference("dark"))

    expect(result.current).toBe("dark")
  })

  it("setPreference aplica a escolha mesmo quando a escrita é bloqueada, avisando no console", () => {
    vi.spyOn(window.localStorage, "setItem").mockImplementation(() => {
      throw new DOMException("bloqueado", "SecurityError")
    })
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const theme = createTheme({ storageKey: STORAGE_KEY })
    theme.installTheme()

    expect(() => theme.setPreference("dark")).not.toThrow()
    expect(isDarkApplied()).toBe(true)
    expect(warn).toHaveBeenCalledTimes(1)
  })

  it("renderiza no servidor sem quebrar, com o padrão do sistema", () => {
    const theme = createTheme({ storageKey: STORAGE_KEY })
    function Probe() {
      return React.createElement("span", null, `${theme.usePreference()}|${theme.useIsDark()}`)
    }

    expect(renderToString(React.createElement(Probe))).toBe("<span>system|false</span>")
  })

  it("installTheme instala uma vez, mesmo quando chamado de novo", () => {
    const theme = createTheme({ storageKey: STORAGE_KEY })
    theme.installTheme()
    theme.installTheme()

    expect(schemeChangeListeners).toHaveLength(1)
  })

  it("uninstallTheme só remove os listeners quando o último provider sai", () => {
    const theme = createTheme({ storageKey: STORAGE_KEY })
    theme.installTheme()
    theme.installTheme()

    theme.uninstallTheme()
    expect(schemeChangeListeners).toHaveLength(1)

    theme.uninstallTheme()
    expect(schemeChangeListeners).toHaveLength(0)
  })

  it("acompanha a escolha salva em outra aba", () => {
    const theme = createTheme({ storageKey: STORAGE_KEY })
    theme.installTheme()

    window.localStorage.setItem(STORAGE_KEY, "dark")
    window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }))

    expect(isDarkApplied()).toBe(true)
  })

  it("ignora mudanças de outras chaves", () => {
    const theme = createTheme({ storageKey: STORAGE_KEY })
    theme.installTheme()

    window.localStorage.setItem("outro-app", "dark")
    window.dispatchEvent(new StorageEvent("storage", { key: "outro-app" }))

    expect(isDarkApplied()).toBe(false)
  })

  it("defaultTheme guarda a escolha na chave padrão", () => {
    defaultTheme.toggleTheme()
    expect(isDarkApplied()).toBe(true)
    expect(window.localStorage.getItem(DEFAULT_THEME_STORAGE_KEY)).toBe("dark")

    defaultTheme.setPreference("system")
    expect(isDarkApplied()).toBe(false)
  })

  it("volta a seguir o sistema quando outra aba limpa o armazenamento", () => {
    const theme = createTheme({ storageKey: STORAGE_KEY })
    theme.installTheme()
    theme.setPreference("dark")

    window.localStorage.clear()
    window.dispatchEvent(new StorageEvent("storage", { key: null }))

    expect(isDarkApplied()).toBe(false)
  })
})
