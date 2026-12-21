import { act, fireEvent, render, renderHook, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { FileText, LayoutDashboard, Users } from "lucide-react"
import * as React from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { createTheme } from "@/hooks/use-theme"
import { LinkProvider, type RenderLink, type RenderLinkProps } from "@/lib/render-link"
import { UIProvider } from "../overlays/ui-provider"
import {
  AppShell,
  type AppShellItem,
  type AppShellProps,
  defaultAppShellLabels,
  useAppShell,
} from "./app-shell"

const STORAGE_KEY = "amf-ui:sidebar:collapsed"

const items: AppShellItem[] = [
  { id: "dash", label: "Dashboard", icon: LayoutDashboard, href: "#dash" },
  { id: "users", label: "Usuários", icon: Users, href: "#users" },
]

// --- matchMedia stub (desktop by default, flips to mobile on demand) -------

type Listener = (event: MediaQueryListEvent) => void

function installMatchMedia(initialMobile: boolean) {
  const listeners = new Set<Listener>()
  const mql = {
    matches: initialMobile,
    media: "(max-width: 767px)",
    onchange: null,
    addListener: (l: Listener) => listeners.add(l),
    removeListener: (l: Listener) => listeners.delete(l),
    addEventListener: (_: string, l: Listener) => listeners.add(l),
    removeEventListener: (_: string, l: Listener) => listeners.delete(l),
    dispatchEvent: () => false,
  }
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: () => mql as unknown as MediaQueryList,
  })
  return {
    setMobile(matches: boolean) {
      mql.matches = matches
      act(() => {
        for (const l of listeners) l({ matches } as MediaQueryListEvent)
      })
    },
  }
}

const originalMatchMedia = window.matchMedia

// --- helpers ---------------------------------------------------------------

function renderShell({
  renderLink,
  ...props
}: Partial<AppShellProps> & { renderLink?: RenderLink } = {}) {
  // As `wrapper`, so a `rerender` keeps the provider (and the shell mounted).
  const utils = render(
    <AppShell items={items} {...props}>
      {props.children ?? <p>Conteúdo da página</p>}
    </AppShell>,
    {
      wrapper: ({ children }) => <LinkProvider renderLink={renderLink}>{children}</LinkProvider>,
    },
  )
  const root = utils.container.querySelector('[data-slot="app-shell"]') as HTMLElement
  const aside = utils.container.querySelector('[data-slot="app-shell-sidebar"]') as HTMLElement
  const topBar = utils.container.querySelector('[data-slot="app-shell-navbar"]') as HTMLElement
  const mobileBar = utils.container.querySelector(
    '[data-slot="app-shell-mobile-bar"]',
  ) as HTMLElement
  const main = utils.container.querySelector("main") as HTMLElement
  return { ...utils, root, aside, topBar, mobileBar, main }
}

async function openMobileMenu() {
  await userEvent.click(screen.getByRole("button", { name: "Abrir menu" }))
  return screen.getByRole("dialog", { name: "Menu" })
}

function FooterProbe() {
  const { collapsed, isMobile, closeMenu } = useAppShell()
  return (
    <div
      data-testid="footer-probe"
      data-collapsed={String(collapsed)}
      data-mobile={String(isMobile)}
    >
      <button type="button" onClick={closeMenu}>
        Fechar pelo footer
      </button>
    </div>
  )
}

describe("AppShell", () => {
  beforeEach(() => {
    window.localStorage.clear()
    installMatchMedia(false)
  })

  afterEach(() => {
    window.localStorage.clear()
    document.documentElement.classList.remove("dark")
    vi.restoreAllMocks()
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: originalMatchMedia,
    })
  })

  describe("layout", () => {
    it("renders the page inside <main id='conteudo'>", () => {
      const { main } = renderShell()
      expect(main).toHaveAttribute("id", "conteudo")
      expect(main).toHaveAttribute("data-slot", "app-shell-main")
      expect(within(main).getByText("Conteúdo da página")).toBeInTheDocument()
    })

    it("fills the viewport and only lets <main> scroll", () => {
      const { root, main } = renderShell()
      expect(root).toHaveClass("h-dvh", "overflow-hidden")
      expect(main).toHaveClass("min-h-0", "flex-1", "overflow-y-auto")
    })

    it("keeps the focused field above a sticky bar of actions", () => {
      const { main } = renderShell()
      expect(main).toHaveClass("sm:has-[[data-sticky]]:scroll-pb-24")
    })

    it("hands the scrolling <main> to mainRef, for the router's scroll restoration", () => {
      const mainRef = { current: null as HTMLElement | null }
      const { main } = renderShell({ mainRef })
      expect(mainRef.current).toBe(main)
    })

    it("lets the page flow on paper: no viewport box, no inner scroll, no menu", () => {
      const { root, aside, main } = renderShell()
      expect(root).toHaveClass("print:h-auto", "print:overflow-visible")
      expect(main).toHaveClass("print:overflow-visible")
      expect(aside).toHaveClass("print:hidden")
    })

    it("fills the viewport", () => {
      const { root } = renderShell()
      expect(root).toHaveClass("h-dvh")
    })

    it("renders a skip link that targets the main content", () => {
      const { main } = renderShell()
      const skip = screen.getByRole("link", { name: "Pular para o conteúdo" })
      expect(skip).toHaveAttribute("href", "#conteudo")
      expect(skip).toHaveClass("sr-only", "focus:not-sr-only")
      // Programmatically focusable so the skip link actually moves focus.
      expect(main).toHaveAttribute("tabindex", "-1")
    })

    // With a hash router `#conteudo` is a route: following the link opened a
    // "not found" page. The link moves the focus and leaves the URL alone.
    it("the skip link focuses the content without changing the URL", async () => {
      const { main } = renderShell()
      const before = window.location.href
      const onHashChange = vi.fn()
      window.addEventListener("hashchange", onHashChange)
      const skip = screen.getByRole("link", { name: "Pular para o conteúdo" })
      skip.focus()
      await userEvent.keyboard("{Enter}")
      expect(main).toHaveFocus()
      await userEvent.click(skip)
      expect(main).toHaveFocus()
      expect(window.location.href).toBe(before)
      expect(onHashChange).not.toHaveBeenCalled()
      window.removeEventListener("hashchange", onHashChange)
    })

    it("applies the standard content padding by default", () => {
      const { main } = renderShell()
      expect(main).toHaveClass("p-4", "md:p-6")
    })

    it("drops the content padding with contentPadding={false}", () => {
      const { main } = renderShell({ contentPadding: false })
      expect(main).not.toHaveClass("p-4")
      expect(main).not.toHaveClass("md:p-6")
    })

    it("shows the desktop menu from 768px and the mobile bar below it", () => {
      const { aside, mobileBar } = renderShell()
      expect(aside).toHaveClass("hidden", "md:flex")
      expect(mobileBar).toHaveClass("md:hidden")
    })

    it("uses the sidebar tokens for the menu surface", () => {
      const { aside } = renderShell()
      expect(aside).toHaveClass("bg-sidebar", "text-sidebar-foreground", "border-r")
    })
  })

  describe("menu header", () => {
    it("renders brand and brandText in the expanded menu", () => {
      const { aside } = renderShell({
        defaultCollapsed: false,
        brand: <span data-testid="brand">D</span>,
        brandText: "Dash",
      })
      const header = aside.querySelector('[data-slot="app-shell-brand"]') as HTMLElement
      expect(within(header).getByTestId("brand")).toBeInTheDocument()
      expect(within(header).getByText("Dash")).toBeInTheDocument()
    })

    it("keeps only the brand mark in the collapsed rail", () => {
      const { aside } = renderShell({
        defaultCollapsed: true,
        brand: <span data-testid="brand">D</span>,
        brandText: "Dash",
      })
      const header = aside.querySelector('[data-slot="app-shell-brand"]') as HTMLElement
      expect(within(header).getByTestId("brand")).toBeInTheDocument()
      expect(within(header).queryByText("Dash")).not.toBeInTheDocument()
    })

    it("omits the header row when there is neither brand nor brandText", () => {
      const { aside, mobileBar } = renderShell({ defaultCollapsed: false })
      expect(aside.querySelector('[data-slot="app-shell-brand"]')).toBeNull()
      expect(mobileBar.querySelector('[data-slot="app-shell-brand-mark"]')).toBeNull()
      // The menu starts straight at the items.
      expect(aside.firstElementChild?.tagName).toBe("NAV")
    })

    it("renders the header row with brandText alone", () => {
      const { aside } = renderShell({ defaultCollapsed: false, brandText: "Dash" })
      const header = aside.querySelector('[data-slot="app-shell-brand"]') as HTMLElement
      expect(within(header).getByText("Dash")).toBeInTheDocument()
      expect(header.querySelector('[data-slot="app-shell-brand-mark"]')).toBeNull()
    })

    it("keeps the brand non-interactive without onBrandClick", () => {
      const { aside } = renderShell({ defaultCollapsed: false, brand: <span>D</span> })
      const mark = aside.querySelector('[data-slot="app-shell-brand-mark"]') as HTMLElement
      expect(mark.tagName).toBe("SPAN")
      expect(screen.queryByRole("button", { name: "Voltar" })).not.toBeInTheDocument()
    })

    it("makes a logo image fill the brand box, without a class in the app", () => {
      const { aside } = renderShell({
        defaultCollapsed: false,
        brand: <img src="/logo.svg" alt="" />,
      })
      const mark = aside.querySelector('[data-slot="app-shell-brand-mark"]') as HTMLElement
      expect(mark).toHaveClass("[&>img]:size-full", "[&>img]:object-contain", "[&>svg]:size-full")
    })

    it("turns the brand into a 'Voltar' button with onBrandClick", async () => {
      const onBrandClick = vi.fn()
      const { aside } = renderShell({
        defaultCollapsed: false,
        brand: <span>D</span>,
        onBrandClick,
      })
      await userEvent.click(within(aside).getByRole("button", { name: "Voltar" }))
      expect(onBrandClick).toHaveBeenCalledTimes(1)
    })

    it("does not toggle the menu when the brand is clicked", async () => {
      const { root, aside } = renderShell({
        defaultCollapsed: false,
        brand: <span>D</span>,
        onBrandClick: () => {},
      })
      await userEvent.click(within(aside).getByRole("button", { name: "Voltar" }))
      expect(root).toHaveAttribute("data-state", "expanded")
    })

    it("gives the menu header and the navbar the same 64px height and bottom border", () => {
      const { aside, topBar } = renderShell({
        brand: <span>D</span>,
        navbar: <span>Busca</span>,
      })
      const header = aside.querySelector('[data-slot="app-shell-brand"]') as HTMLElement
      for (const bar of [header, topBar]) {
        expect(bar).toHaveClass("h-16", "shrink-0", "border-b")
      }
    })
  })

  describe("navbar", () => {
    it("hides the top bar on desktop when there is no navbar", () => {
      const { topBar } = renderShell()
      expect(topBar).toHaveClass("md:hidden")
      expect(topBar.querySelector('[data-slot="app-shell-navbar-content"]')).toBeNull()
    })

    it("renders the navbar once, in the top bar above the content", () => {
      const { topBar } = renderShell({ navbar: <span>Notificações</span> })
      expect(topBar).not.toHaveClass("md:hidden")
      expect(screen.getAllByText("Notificações")).toHaveLength(1)
      const content = topBar.querySelector('[data-slot="app-shell-navbar-content"]') as HTMLElement
      expect(within(content).getByText("Notificações")).toBeInTheDocument()
    })

    it("pads the navbar like the content so both line up", () => {
      const { topBar } = renderShell({ navbar: <span>Busca</span> })
      expect(topBar).toHaveClass("md:px-6")
    })

    it("places the navbar after the mobile menu button and brand", () => {
      const { topBar, mobileBar } = renderShell({
        brandText: "Dash",
        navbar: <span>Busca</span>,
      })
      const content = topBar.querySelector('[data-slot="app-shell-navbar-content"]') as HTMLElement
      expect(mobileBar.compareDocumentPosition(content) & Node.DOCUMENT_POSITION_FOLLOWING).toBe(
        Node.DOCUMENT_POSITION_FOLLOWING,
      )
      expect(content).toHaveClass("justify-end", "md:justify-start")
    })
  })

  describe("footer", () => {
    it("renders nothing in the footer slot without footer", () => {
      const { container } = renderShell({ defaultCollapsed: false })
      expect(container.querySelector('[data-slot="app-shell-footer"]')).toBeNull()
      expect(screen.queryByRole("button", { name: "Sair" })).not.toBeInTheDocument()
    })

    it("renders the footer below the collapse control and above the account band", () => {
      const { aside } = renderShell({
        defaultCollapsed: false,
        footer: <span>Conta</span>,
      })
      const footer = aside.querySelector('[data-slot="app-shell-footer"]') as HTMLElement
      const band = aside.querySelector('[data-slot="app-shell-account"]') as HTMLElement
      expect(within(footer).getByText("Conta")).toBeInTheDocument()
      const collapse = aside.querySelector('[data-slot="app-shell-collapse"]') as HTMLElement
      const following = Node.DOCUMENT_POSITION_FOLLOWING
      expect(collapse.compareDocumentPosition(footer) & following).toBe(following)
      expect(footer.compareDocumentPosition(band) & following).toBe(following)
      expect(aside.lastElementChild).toBe(band)
    })
  })

  describe("account and theme", () => {
    const onSignOut = vi.fn()
    const account = { name: "Matheus Sena", onSignOut }

    beforeEach(() => {
      onSignOut.mockClear()
    })

    function shell(props: Partial<AppShellProps> = {}) {
      const theme = createTheme({ storageKey: "test:app-shell-theme" })
      return { ...renderShell({ defaultCollapsed: false, theme, ...props }), theme }
    }

    function bandOf(root: HTMLElement) {
      return root.querySelector('[data-slot="app-shell-account"]') as HTMLElement
    }

    it("lays the row out as avatar, name, theme, then sign-out", () => {
      const { aside } = shell({ account })
      const band = bandOf(aside)
      const avatar = within(band).getByRole("img", { name: "Matheus Sena" })
      const name = within(band).getByText("Matheus Sena")
      const themeButton = within(band).getByRole("button", { name: "Usar tema escuro" })
      const signOut = within(band).getByRole("button", { name: "Sair" })
      const following = Node.DOCUMENT_POSITION_FOLLOWING
      expect(within(band).getByText("MS")).toBeInTheDocument()
      expect(avatar.compareDocumentPosition(name) & following).toBe(following)
      expect(name.compareDocumentPosition(themeButton) & following).toBe(following)
      expect(themeButton.compareDocumentPosition(signOut) & following).toBe(following)
    })

    it("drops the circle when avatar is false and ignores src", () => {
      const { aside } = shell({
        account: { ...account, avatar: false, src: "https://example.com/a.jpg" },
      })
      const band = bandOf(aside)
      expect(band.querySelector('[data-slot="avatar"]')).toBeNull()
      expect(within(band).getByText("Matheus Sena")).toBeInTheDocument()
      expect(within(band).getByRole("button", { name: "Sair" })).toBeInTheDocument()
    })

    it("shows the photo when avatar is on and src is set", async () => {
      const originalImage = window.Image
      class MockImage {
        complete = false
        naturalWidth = 0
        private listeners: Record<string, Array<(event: { currentTarget: MockImage }) => void>> = {}
        set src(_value: string) {
          this.complete = true
          this.naturalWidth = 1
          queueMicrotask(() => {
            for (const cb of this.listeners.load ?? []) cb({ currentTarget: this })
          })
        }
        addEventListener(name: string, cb: (event: { currentTarget: MockImage }) => void) {
          this.listeners[name] = [...(this.listeners[name] ?? []), cb]
        }
        removeEventListener(name: string, cb: (event: { currentTarget: MockImage }) => void) {
          this.listeners[name] = (this.listeners[name] ?? []).filter((listener) => listener !== cb)
        }
      }
      window.Image = MockImage as unknown as typeof Image
      try {
        const { aside } = shell({
          account: { ...account, src: "https://example.com/a.jpg" },
        })
        await waitFor(() => {
          expect(aside.querySelector('[data-slot="avatar-image"]')).toHaveAttribute(
            "src",
            "https://example.com/a.jpg",
          )
        })
      } finally {
        window.Image = originalImage
      }
    })

    it("keeps theme and sign-out on the rail, without the name", () => {
      const { aside } = shell({ account, defaultCollapsed: true })
      expect(within(aside).getByRole("img", { name: "Matheus Sena" })).toBeInTheDocument()
      expect(within(aside).queryByText("Matheus Sena")).not.toBeInTheDocument()
      expect(within(aside).getByRole("button", { name: "Usar tema escuro" })).toBeInTheDocument()
      expect(within(aside).getByRole("button", { name: "Sair" })).toBeInTheDocument()
    })

    it("on the rail without an avatar, does not invent a circle", () => {
      const { aside } = shell({
        account: { ...account, avatar: false },
        defaultCollapsed: true,
      })
      expect(within(aside).queryByRole("img")).not.toBeInTheDocument()
      expect(within(aside).queryByText("Matheus Sena")).not.toBeInTheDocument()
      expect(within(aside).getByRole("button", { name: "Sair" })).toBeInTheDocument()
    })

    it("without account, keeps only the theme control, and not in the navbar", () => {
      const { aside, topBar } = shell({
        navbar: <button type="button">Avisos</button>,
      })
      expect(within(aside).queryByRole("button", { name: "Sair" })).not.toBeInTheDocument()
      expect(within(aside).queryByRole("img")).not.toBeInTheDocument()
      expect(within(aside).getByRole("button", { name: "Usar tema escuro" })).toBeInTheDocument()
      expect(
        within(topBar).queryByRole("button", { name: "Usar tema escuro" }),
      ).not.toBeInTheDocument()
    })

    it("writes the passed theme's storage key and flips the dark class", async () => {
      const theme = createTheme({ storageKey: "test:app-shell-theme" })
      const { aside } = renderShell({ defaultCollapsed: false, theme })
      await userEvent.click(within(aside).getByRole("button", { name: "Usar tema escuro" }))
      expect(document.documentElement.classList.contains("dark")).toBe(true)
      expect(window.localStorage.getItem("test:app-shell-theme")).toBe("dark")
      expect(within(aside).getByRole("button", { name: "Usar tema claro" })).toBeInTheDocument()
    })

    it("calls onSignOut from the fixed button", async () => {
      const { aside } = shell({ account })
      await userEvent.click(within(aside).getByRole("button", { name: "Sair" }))
      expect(onSignOut).toHaveBeenCalledOnce()
    })

    it("themeToggle={false} removes only the theme control", () => {
      const { aside } = shell({ account, themeToggle: false })
      expect(
        within(aside).queryByRole("button", { name: "Usar tema escuro" }),
      ).not.toBeInTheDocument()
      expect(within(aside).getByRole("button", { name: "Sair" })).toBeInTheDocument()
    })

    it("a name cut by the ellipsis shows whole in the library Tooltip", async () => {
      const long = "Maria Aparecida dos Santos Albuquerque"
      const { aside } = shell({ account: { ...account, name: long } })
      const name = within(aside).getByText(long)
      Object.defineProperty(name, "scrollWidth", { configurable: true, value: 300 })
      Object.defineProperty(name, "clientWidth", { configurable: true, value: 120 })
      await userEvent.hover(name)
      expect(await screen.findByRole("tooltip")).toHaveTextContent(long)
    })

    it("outside UIProvider, the theme control works with no warning", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const theme = createTheme({ storageKey: "nao-instalado" })
      try {
        const { aside } = shell({ account, theme })
        await userEvent.click(within(aside).getByRole("button", { name: "Usar tema escuro" }))
        expect(document.documentElement.classList.contains("dark")).toBe(true)
        await new Promise((resolve) => setTimeout(resolve, 10))
        expect(warn).not.toHaveBeenCalledWith(expect.stringContaining("[AppShell]"))
      } finally {
        warn.mockRestore()
      }
    })

    it("outside UIProvider, with an installed theme, says nothing", async () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      const theme = createTheme({ storageKey: "instalado" })
      theme.installTheme()
      try {
        shell({ account, theme })
        await new Promise((resolve) => setTimeout(resolve, 10))
        expect(warn).not.toHaveBeenCalledWith(expect.stringContaining("[AppShell]"))
      } finally {
        theme.uninstallTheme()
        warn.mockRestore()
      }
    })

    it("under UIProvider theme={false} hides the theme control by itself", () => {
      render(
        <UIProvider theme={false} toaster={false} titleTooltips={false}>
          <AppShell items={items} account={account}>
            <p>Conteúdo</p>
          </AppShell>
        </UIProvider>,
      )
      const aside = document.querySelector('[data-slot="app-shell-sidebar"]') as HTMLElement
      expect(
        within(aside).queryByRole("button", { name: "Usar tema escuro" }),
      ).not.toBeInTheDocument()
      expect(within(aside).getByRole("button", { name: "Sair" })).toBeInTheDocument()
    })

    it("under UIProvider theme={false}, themeToggle brings the control back", () => {
      render(
        <UIProvider theme={false} toaster={false} titleTooltips={false}>
          <AppShell items={items} account={account} themeToggle>
            <p>Conteúdo</p>
          </AppShell>
        </UIProvider>,
      )
      const aside = document.querySelector('[data-slot="app-shell-sidebar"]') as HTMLElement
      expect(within(aside).getByRole("button", { name: "Usar tema escuro" })).toBeInTheDocument()
    })

    it("puts the same row in the mobile menu, not in the top bar", async () => {
      installMatchMedia(true)
      const { topBar } = shell({ account })
      expect(screen.queryByRole("button", { name: "Sair" })).not.toBeInTheDocument()
      const menu = await openMobileMenu()
      const band = bandOf(menu)
      expect(within(band).getByRole("img", { name: "Matheus Sena" })).toBeInTheDocument()
      expect(within(band).getByText("Matheus Sena")).toBeInTheDocument()
      expect(within(band).getByRole("button", { name: "Usar tema escuro" })).toBeInTheDocument()
      expect(within(band).getByRole("button", { name: "Sair" })).toBeInTheDocument()
      expect(
        within(topBar).queryByRole("button", { name: "Usar tema escuro" }),
      ).not.toBeInTheDocument()
    })

    it("skeletons the band, out of the tab order, and skips the circle without an avatar", () => {
      const { aside } = shell({ account, loading: true })
      const band = bandOf(aside)
      expect(band).toHaveAttribute("aria-hidden", "true")
      expect(within(aside).queryByRole("button", { name: "Sair" })).not.toBeInTheDocument()
      expect(band.querySelectorAll('[data-width="8"]')).toHaveLength(3)
      expect(band.querySelector('[data-slot="skeleton-text"]')).toHaveTextContent("Matheus Sena")

      const { aside: rail } = shell({
        account: { ...account, avatar: false },
        loading: true,
        defaultCollapsed: true,
      })
      const railBand = bandOf(rail)
      expect(railBand.querySelectorAll('[data-width="8"]')).toHaveLength(2)
      expect(railBand.querySelector('[data-slot="skeleton-text"]')).toBeNull()
    })
  })

  describe("collapse", () => {
    it("starts collapsed by default", () => {
      const { root, aside } = renderShell()
      expect(root).toHaveAttribute("data-state", "collapsed")
      expect(aside).toHaveAttribute("data-state", "collapsed")
      expect(aside).toHaveClass("w-16")
      expect(within(aside).getByRole("button", { name: "Expandir menu" })).toBeInTheDocument()
    })

    it("starts expanded with defaultCollapsed={false}", () => {
      const { aside } = renderShell({ defaultCollapsed: false })
      expect(aside).toHaveAttribute("data-state", "expanded")
      expect(aside).toHaveClass("w-64")
      expect(within(aside).getByRole("button", { name: "Recolher menu" })).toBeInTheDocument()
      expect(within(aside).getByText("Recolher menu")).toBeInTheDocument()
    })

    it("toggles from the button at the bottom and persists the choice", async () => {
      const { aside } = renderShell()
      await userEvent.click(within(aside).getByRole("button", { name: "Expandir menu" }))
      expect(aside).toHaveAttribute("data-state", "expanded")
      expect(within(aside).getByText("Dashboard")).toBeInTheDocument()
      expect(window.localStorage.getItem(STORAGE_KEY)).toBe("false")

      await userEvent.click(within(aside).getByRole("button", { name: "Recolher menu" }))
      expect(aside).toHaveAttribute("data-state", "collapsed")
      expect(window.localStorage.getItem(STORAGE_KEY)).toBe("true")
    })

    it("keeps keyboard focus on the toggle when collapsing and expanding", async () => {
      const { aside } = renderShell({ defaultCollapsed: false })
      const toggle = within(aside).getByRole("button", { name: "Recolher menu" })
      toggle.focus()
      await userEvent.keyboard("{Enter}")
      expect(aside).toHaveAttribute("data-state", "collapsed")
      expect(document.activeElement).toBe(toggle)
      expect(toggle).toHaveAccessibleName("Expandir menu")
      await userEvent.keyboard("{Enter}")
      expect(aside).toHaveAttribute("data-state", "expanded")
      expect(document.activeElement).toBe(toggle)
    })

    describe("control", () => {
      it("follows a controlled `collapsed` and reports the toggle", async () => {
        window.localStorage.setItem(STORAGE_KEY, "true")
        const onCollapsedChange = vi.fn()
        const { aside, rerender } = renderShell({ collapsed: false, onCollapsedChange })
        expect(aside).toHaveAttribute("data-state", "expanded")
        await userEvent.click(within(aside).getByRole("button", { name: "Recolher menu" }))
        expect(onCollapsedChange).toHaveBeenCalledWith(true)
        // The owner decides: nothing changes until the prop does.
        expect(aside).toHaveAttribute("data-state", "expanded")
        // And the owner persists it, not the shell.
        expect(window.localStorage.getItem(STORAGE_KEY)).toBe("true")
        rerender(
          <AppShell items={items} collapsed onCollapsedChange={onCollapsedChange}>
            <p>Conteúdo da página</p>
          </AppShell>,
        )
        expect(aside).toHaveAttribute("data-state", "collapsed")
      })

      it("reports the toggle when uncontrolled too", async () => {
        const onCollapsedChange = vi.fn()
        const { aside } = renderShell({ onCollapsedChange })
        await userEvent.click(within(aside).getByRole("button", { name: "Expandir menu" }))
        expect(onCollapsedChange).toHaveBeenCalledWith(false)
        expect(aside).toHaveAttribute("data-state", "expanded")
      })

      it("saves the choice under storageKey (one per user, per screen…)", async () => {
        window.localStorage.setItem("crm:menu:ana", "false")
        const { aside } = renderShell({ storageKey: "crm:menu:ana" })
        expect(aside).toHaveAttribute("data-state", "expanded")
        await userEvent.click(within(aside).getByRole("button", { name: "Recolher menu" }))
        expect(window.localStorage.getItem("crm:menu:ana")).toBe("true")
        expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull()
      })

      it("neither reads nor writes storage with storageKey={false}", async () => {
        window.localStorage.setItem(STORAGE_KEY, "false")
        const { aside } = renderShell({ storageKey: false })
        expect(aside).toHaveAttribute("data-state", "collapsed")
        await userEvent.click(within(aside).getByRole("button", { name: "Expandir menu" }))
        expect(aside).toHaveAttribute("data-state", "expanded")
        expect(window.localStorage.getItem(STORAGE_KEY)).toBe("false")
        await userEvent.click(within(aside).getByRole("button", { name: "Recolher menu" }))
        expect(window.localStorage.getItem(STORAGE_KEY)).toBe("false")
      })

      it("toggles through useAppShell().toggle (for a keyboard shortcut)", async () => {
        function ShortcutButton() {
          const { toggle } = useAppShell()
          return (
            <button type="button" onClick={toggle}>
              Atalho
            </button>
          )
        }
        const { aside } = renderShell({ navbar: <ShortcutButton /> })
        await userEvent.click(screen.getByRole("button", { name: "Atalho" }))
        expect(aside).toHaveAttribute("data-state", "expanded")
        await userEvent.click(screen.getByRole("button", { name: "Atalho" }))
        expect(aside).toHaveAttribute("data-state", "collapsed")
      })
    })

    it("points the collapse button at the menu it controls", () => {
      const { aside } = renderShell()
      const button = within(aside).getByRole("button", { name: "Expandir menu" })
      expect(aside.id).not.toBe("")
      expect(button).toHaveAttribute("aria-controls", aside.id)
    })

    it("reads the stored choice over defaultCollapsed", () => {
      window.localStorage.setItem(STORAGE_KEY, "false")
      const { aside } = renderShell({ defaultCollapsed: true })
      expect(aside).toHaveAttribute("data-state", "expanded")
    })

    it("reads a stored collapsed choice over defaultCollapsed={false}", () => {
      window.localStorage.setItem(STORAGE_KEY, "true")
      const { aside } = renderShell({ defaultCollapsed: false })
      expect(aside).toHaveAttribute("data-state", "collapsed")
    })

    it("ignores an unexpected stored value", () => {
      window.localStorage.setItem(STORAGE_KEY, "talvez")
      const { aside } = renderShell({ defaultCollapsed: false })
      expect(aside).toHaveAttribute("data-state", "expanded")
    })

    // A full localStorage throws on setItem and still answers getItem: the
    // choice went to memory, the shell read storage, and the button did
    // nothing. Each case uses its own key (the memory is the module's).
    it("the toggle works when the storage is full, from no saved choice", async () => {
      vi.spyOn(window.localStorage, "setItem").mockImplementation(() => {
        throw new DOMException("The quota has been exceeded.", "QuotaExceededError")
      })
      const { aside } = renderShell({ defaultCollapsed: true, storageKey: "cheio-1" })
      await userEvent.click(within(aside).getByRole("button", { name: "Expandir menu" }))
      expect(aside).toHaveAttribute("data-state", "expanded")
      await userEvent.click(within(aside).getByRole("button", { name: "Recolher menu" }))
      expect(aside).toHaveAttribute("data-state", "collapsed")
      vi.restoreAllMocks()
    })

    it("the toggle works when the storage is full, over an older saved choice", async () => {
      window.localStorage.setItem("cheio-2", "true")
      vi.spyOn(window.localStorage, "setItem").mockImplementation(() => {
        throw new DOMException("The quota has been exceeded.", "QuotaExceededError")
      })
      const onCollapsedChange = vi.fn()
      const { aside } = renderShell({ storageKey: "cheio-2", onCollapsedChange })
      expect(aside).toHaveAttribute("data-state", "collapsed")
      await userEvent.click(within(aside).getByRole("button", { name: "Expandir menu" }))
      expect(aside).toHaveAttribute("data-state", "expanded")
      // What the app heard is what the screen shows.
      expect(onCollapsedChange).toHaveBeenLastCalledWith(false)
      vi.restoreAllMocks()
    })

    it("does not write to storage until the user toggles", () => {
      renderShell({ defaultCollapsed: false })
      expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull()
    })

    it("keeps working when storage is blocked", async () => {
      vi.spyOn(window.localStorage, "getItem").mockImplementation(() => {
        throw new Error("SecurityError")
      })
      vi.spyOn(window.localStorage, "setItem").mockImplementation(() => {
        throw new Error("SecurityError")
      })
      // Its own key: the choice it could not save stays in memory for the
      // page (the module), as it would in a real tab.
      const { aside } = renderShell({ defaultCollapsed: true, storageKey: "bloqueado" })
      expect(aside).toHaveAttribute("data-state", "collapsed")
      await userEvent.click(within(aside).getByRole("button", { name: "Expandir menu" }))
      expect(aside).toHaveAttribute("data-state", "expanded")
    })

    it("hides the labels in the rail but keeps them as the accessible name", () => {
      const { aside } = renderShell()
      expect(within(aside).getByText("Dashboard")).toHaveClass("sr-only")
      expect(within(aside).getByRole("link", { name: "Dashboard" })).toBeInTheDocument()
      expect(within(aside).getByRole("link", { name: "Usuários" })).toBeInTheDocument()
    })

    it("turns a badge into a dot in the rail and keeps its count in the name", () => {
      const { aside } = renderShell({
        items: [{ ...items[0]!, badge: <span data-testid="badge">3</span> }, items[1]!],
      })
      // Each part is its own box: engines put a space around the comma.
      const link = within(aside).getByRole("link", { name: /^Dashboard\s*,\s*3$/ })
      expect(within(link).getByTestId("badge").parentElement).toHaveClass("sr-only")
      expect(link.querySelector('[data-slot="app-shell-item-dot"]')).not.toBeNull()
      // No badge, no dot.
      const users = within(aside).getByRole("link", { name: "Usuários" })
      expect(users.querySelector('[data-slot="app-shell-item-dot"]')).toBeNull()
    })

    it("shows the initial of an item without an icon in the rail", () => {
      const { aside } = renderShell({ items: [{ id: "leads", label: "leads", href: "#leads" }] })
      const link = within(aside).getByRole("link", { name: "leads" })
      const initial = link.querySelector('[data-slot="app-shell-item-initial"]')
      expect(initial).toHaveTextContent("L")
      expect(initial).toHaveAttribute("aria-hidden", "true")
    })

    it("does not show the initial in the expanded menu", () => {
      const { aside } = renderShell({
        defaultCollapsed: false,
        items: [{ id: "leads", label: "Leads", href: "#leads" }],
      })
      expect(aside.querySelector('[data-slot="app-shell-item-initial"]')).toBeNull()
    })
  })

  describe("useAppShell", () => {
    it("exposes the collapsed state to the footer and follows the toggle", async () => {
      const { aside } = renderShell({ footer: <FooterProbe /> })
      const probe = within(aside).getByTestId("footer-probe")
      expect(probe).toHaveAttribute("data-collapsed", "true")
      await userEvent.click(within(aside).getByRole("button", { name: "Expandir menu" }))
      expect(within(aside).getByTestId("footer-probe")).toHaveAttribute("data-collapsed", "false")
    })

    it("exposes the state to the navbar and the page", () => {
      function Probe({ id }: { id: string }) {
        const { collapsed, isMobile } = useAppShell()
        return <span data-testid={id}>{`${collapsed}:${isMobile}`}</span>
      }
      renderShell({ navbar: <Probe id="navbar" />, children: <Probe id="page" /> })
      expect(screen.getByTestId("navbar")).toHaveTextContent("true:false")
      expect(screen.getByTestId("page")).toHaveTextContent("true:false")
    })

    it("reports isMobile below 768px", async () => {
      installMatchMedia(true)
      renderShell({ footer: <FooterProbe /> })
      // Below 768px the footer lives in the menu dialog only.
      await userEvent.click(screen.getByRole("button", { name: "Abrir menu" }))
      expect(screen.getByTestId("footer-probe")).toHaveAttribute("data-mobile", "true")
    })

    it("throws a clear error outside <AppShell>", () => {
      vi.spyOn(console, "error").mockImplementation(() => {})
      expect(() => renderHook(() => useAppShell())).toThrow(
        "useAppShell() must be called inside <AppShell>.",
      )
    })
  })

  describe("items", () => {
    it("renders labels in the expanded menu", () => {
      const { aside } = renderShell({ defaultCollapsed: false })
      expect(within(aside).getByText("Dashboard")).toBeInTheDocument()
      expect(within(aside).getByText("Usuários")).toBeInTheDocument()
    })

    it("names the <nav> landmark", () => {
      const { aside } = renderShell({ defaultCollapsed: false })
      expect(within(aside).getByRole("navigation", { name: "Navegação principal" })).toBeVisible()
    })

    it("renders item.badge when expanded", () => {
      const { aside } = renderShell({
        defaultCollapsed: false,
        items: [{ ...items[0]!, badge: <span data-testid="badge">3</span> }],
      })
      expect(within(aside).getByTestId("badge")).toBeInTheDocument()
    })

    it("marks the active item via isActive", () => {
      const { aside } = renderShell({
        defaultCollapsed: false,
        isActive: (item) => item.id === "dash",
      })
      const dash = within(aside).getByText("Dashboard").closest("a")
      expect(dash).toHaveAttribute("data-active", "true")
      expect(dash).toHaveAttribute("aria-current", "page")
      const users = within(aside).getByText("Usuários").closest("a")
      expect(users).not.toHaveAttribute("data-active")
      expect(users).not.toHaveAttribute("aria-current")
    })

    it("marks active groups and action items too", () => {
      const { aside } = renderShell({
        defaultCollapsed: false,
        isActive: (item) => item.id !== "idle",
        items: [
          { id: "group", label: "Propostas", items: [{ id: "idle", label: "Pendentes" }] },
          { id: "action", label: "Configurações", onClick: () => {} },
        ],
      })
      expect(within(aside).getByRole("button", { name: "Propostas" })).toHaveAttribute(
        "data-active",
        "true",
      )
      expect(within(aside).getByRole("button", { name: "Configurações" })).toHaveAttribute(
        "data-active",
        "true",
      )
    })

    it("renders the submenu when the group has defaultOpen", () => {
      const { aside } = renderShell({
        defaultCollapsed: false,
        items: [
          {
            id: "reports",
            label: "Relatórios",
            icon: FileText,
            defaultOpen: true,
            items: [
              { id: "fin", label: "Financeiro", href: "#fin" },
              { id: "ops", label: "Operacional", href: "#ops" },
            ],
          },
        ],
      })
      expect(within(aside).getByText("Financeiro").closest("a")).toHaveClass("pl-9")
      expect(within(aside).getByText("Operacional")).toBeInTheDocument()
    })

    describe("structure", () => {
      const tree: AppShellItem[] = [
        { id: "dash", label: "Dashboard", icon: LayoutDashboard, href: "#dash" },
        {
          id: "vendas",
          type: "section",
          label: "Vendas",
          items: [
            { id: "leads", label: "Leads", icon: Users, href: "#leads" },
            {
              id: "propostas",
              label: "Propostas",
              icon: FileText,
              defaultOpen: true,
              items: [{ id: "pend", label: "Pendentes", href: "#pend" }],
            },
          ],
        },
      ]

      it("lays the items out as lists, a nested list per open group", () => {
        const { aside } = renderShell({ defaultCollapsed: false, items: tree })
        const nav = within(aside).getByRole("navigation")
        const top = within(nav).getAllByRole("list")[0]!
        expect(top.parentElement).toBe(nav)
        // Dashboard and the section.
        expect([...top.children].map((child) => child.tagName)).toEqual(["LI", "LI"])
        const group = within(nav).getByRole("button", { name: "Propostas" }).closest("li")!
        expect(within(group).getByRole("list")).toContainElement(
          within(group).getByRole("link", { name: "Pendentes" }),
        )
      })

      it("titles a section and names its list after it", () => {
        const { aside } = renderShell({ defaultCollapsed: false, items: tree })
        const section = within(aside).getByRole("list", { name: "Vendas" })
        expect(within(section).getByRole("link", { name: "Leads" })).toBeInTheDocument()
        expect(within(aside).getByText("Vendas")).toBeVisible()
        // A title is not something to click.
        expect(within(aside).queryByRole("button", { name: "Vendas" })).not.toBeInTheDocument()
        expect(within(aside).queryByRole("link", { name: "Vendas" })).not.toBeInTheDocument()
      })

      it("keeps the section title for screen readers in the rail and draws a divider", () => {
        const { aside } = renderShell({ defaultCollapsed: true, items: tree })
        expect(within(aside).getByRole("list", { name: "Vendas" })).toBeInTheDocument()
        expect(within(aside).getByText("Vendas")).toHaveClass("sr-only")
        expect(aside.querySelector('[data-slot="app-shell-section-divider"]')).not.toBeNull()
      })

      it("opens a link in another tab with target", () => {
        const { aside } = renderShell({
          defaultCollapsed: false,
          items: [{ id: "help", label: "Ajuda", href: "https://ajuda.example", target: "_blank" }],
        })
        const link = within(aside).getByRole("link", { name: "Ajuda" })
        expect(link).toHaveAttribute("target", "_blank")
        expect(link).toHaveAttribute("rel", "noopener noreferrer")
      })

      it("says why an item is disabled, reachable by keyboard and hover", async () => {
        const onClick = vi.fn()
        const { aside } = renderShell({
          defaultCollapsed: false,
          items: [
            {
              id: "fin",
              label: "Financeiro",
              href: "#fin",
              onClick,
              disabled: true,
              disabledReason: "Disponível para o perfil Gestor",
            },
          ],
        })
        const item = within(aside).getByRole("link", { name: "Financeiro" })
        expect(item).toHaveAttribute("aria-disabled", "true")
        expect(item).toHaveAccessibleDescription("Disponível para o perfil Gestor")
        await userEvent.tab()
        await userEvent.tab()
        expect(item).toHaveFocus()
        expect(await screen.findByRole("tooltip")).toHaveTextContent(
          "Disponível para o perfil Gestor",
        )
        await userEvent.click(item)
        expect(onClick).not.toHaveBeenCalled()
      })
    })

    describe("group of the current page", () => {
      const tree: AppShellItem[] = [
        {
          id: "propostas",
          label: "Propostas",
          icon: FileText,
          items: [
            { id: "pendentes", label: "Pendentes", href: "#pendentes" },
            { id: "aprovadas", label: "Aprovadas", href: "#aprovadas" },
          ],
        },
        {
          id: "relatorios",
          label: "Relatórios",
          icon: FileText,
          items: [{ id: "fin", label: "Financeiro", href: "#fin" }],
        },
      ]
      const onAprovadas = (item: AppShellItem) => item.id === "aprovadas"

      it("opens on first render when a child is the current page", () => {
        const { aside } = renderShell({
          defaultCollapsed: false,
          items: tree,
          isActive: onAprovadas,
        })
        expect(within(aside).getByRole("button", { name: "Propostas" })).toHaveAttribute(
          "aria-expanded",
          "true",
        )
        expect(within(aside).getByRole("link", { name: "Aprovadas" })).toHaveAttribute(
          "aria-current",
          "page",
        )
        // The other group stays as it was.
        expect(within(aside).getByRole("button", { name: "Relatórios" })).toHaveAttribute(
          "aria-expanded",
          "false",
        )
      })

      it("marks the group in the rail, where the child is not shown", () => {
        const { aside } = renderShell({
          defaultCollapsed: true,
          items: tree,
          isActive: onAprovadas,
        })
        const group = within(aside).getByRole("button", { name: "Propostas" })
        expect(group).toHaveAttribute("data-active", "true")
        expect(group).toHaveAttribute("aria-current", "true")
        expect(within(aside).getByRole("button", { name: "Relatórios" })).not.toHaveAttribute(
          "data-active",
        )
      })

      it("opens in the mobile menu and remembers the groups the user opened", async () => {
        installMatchMedia(true)
        renderShell({ items: tree, isActive: onAprovadas })
        let menu = await openMobileMenu()
        expect(within(menu).getByRole("link", { name: "Aprovadas" })).toBeInTheDocument()
        await userEvent.click(within(menu).getByRole("button", { name: "Relatórios" }))
        expect(within(menu).getByRole("link", { name: "Financeiro" })).toBeInTheDocument()

        await userEvent.keyboard("{Escape}")
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
        menu = await openMobileMenu()
        expect(within(menu).getByRole("link", { name: "Financeiro" })).toBeInTheDocument()
        expect(within(menu).getByRole("link", { name: "Aprovadas" })).toBeInTheDocument()
      })
    })

    it("keeps the submenu closed by default and toggles it", async () => {
      const onGroupClick = vi.fn()
      const { aside } = renderShell({
        defaultCollapsed: false,
        items: [
          {
            id: "reports",
            label: "Relatórios",
            onClick: onGroupClick,
            items: [{ id: "fin", label: "Financeiro", href: "#fin" }],
          },
        ],
      })
      const trigger = within(aside).getByRole("button", { name: /relatórios/i })
      expect(trigger).toHaveAttribute("aria-expanded", "false")
      expect(within(aside).queryByText("Financeiro")).not.toBeInTheDocument()

      await userEvent.click(trigger)
      expect(trigger).toHaveAttribute("aria-expanded", "true")
      expect(trigger).toHaveAttribute("data-state", "open")
      expect(within(aside).getByText("Financeiro")).toBeInTheDocument()
      expect(onGroupClick).toHaveBeenCalledTimes(1)

      await userEvent.click(trigger)
      expect(within(aside).queryByText("Financeiro")).not.toBeInTheDocument()
    })

    it("keeps the children out of the collapsed rail itself", () => {
      const { aside } = renderShell({
        defaultCollapsed: true,
        items: [
          {
            id: "reports",
            label: "Relatórios",
            defaultOpen: true,
            items: [{ id: "fin", label: "Financeiro", href: "#fin" }],
          },
        ],
      })
      expect(within(aside).getByRole("button", { name: "Relatórios" })).toBeInTheDocument()
      expect(within(aside).queryByText("Financeiro")).not.toBeInTheDocument()
    })

    describe("group in the collapsed rail", () => {
      const reports: AppShellItem = {
        id: "reports",
        label: "Relatórios",
        icon: FileText,
        items: [
          { id: "fin", label: "Financeiro", href: "#fin" },
          { id: "ops", label: "Operacional", href: "#ops" },
        ],
      }

      it("opens a menu of its children next to the rail", async () => {
        const { aside } = renderShell({ defaultCollapsed: true, items: [reports] })
        const group = within(aside).getByRole("button", { name: "Relatórios" })
        expect(group).toHaveAttribute("aria-haspopup", "menu")
        await userEvent.click(group)
        const menu = screen.getByRole("menu")
        expect(group).toHaveAttribute("aria-expanded", "true")
        expect(within(menu).getByRole("menuitem", { name: "Financeiro" })).toHaveAttribute(
          "href",
          "#fin",
        )
        expect(within(menu).getByRole("menuitem", { name: "Operacional" })).toBeInTheDocument()
      })

      it("opens from the keyboard, closes with Escape and gives focus back to the group", async () => {
        const { aside } = renderShell({ defaultCollapsed: true, items: [reports] })
        const group = within(aside).getByRole("button", { name: "Relatórios" })
        group.focus()
        await userEvent.keyboard("{Enter}")
        const menu = screen.getByRole("menu")
        expect(within(menu).getByRole("menuitem", { name: "Financeiro" })).toHaveFocus()
        await userEvent.keyboard("{Escape}")
        expect(screen.queryByRole("menu")).not.toBeInTheDocument()
        expect(group).toHaveFocus()
      })

      it("marks the active child, renders it through renderLink and closes on choice", async () => {
        const onClick = vi.fn()
        const { aside } = renderShell({
          defaultCollapsed: true,
          isActive: (item) => item.id === "ops",
          renderLink: ({ href, ...props }) => <a data-router-link={href} href={href} {...props} />,
          items: [{ ...reports, items: [reports.items![0]!, { ...reports.items![1]!, onClick }] }],
        })
        await userEvent.click(within(aside).getByRole("button", { name: "Relatórios" }))
        const ops = within(screen.getByRole("menu")).getByRole("menuitem", { name: "Operacional" })
        expect(ops).toHaveAttribute("aria-current", "page")
        expect(ops).toHaveAttribute("data-router-link", "#ops")
        await userEvent.click(ops)
        expect(onClick).toHaveBeenCalledTimes(1)
        expect(screen.queryByRole("menu")).not.toBeInTheDocument()
      })

      it("keeps each child's target, badge and disabled reason, as the expanded menu does", async () => {
        const { aside } = renderShell({
          defaultCollapsed: true,
          items: [
            {
              ...reports,
              items: [
                {
                  id: "bi",
                  label: "Painel externo",
                  href: "https://bi.example.com",
                  target: "_blank",
                },
                { id: "novas", label: "Novas", href: "#novas", badge: "3" },
                {
                  id: "audit",
                  label: "Auditoria",
                  href: "#audit",
                  disabled: true,
                  disabledReason: "Disponível para o perfil Gestor",
                },
              ],
            },
          ],
        })
        await userEvent.click(within(aside).getByRole("button", { name: "Relatórios" }))
        const menu = screen.getByRole("menu")
        const external = within(menu).getByRole("menuitem", { name: "Painel externo" })
        expect(external).toHaveAttribute("target", "_blank")
        expect(external).toHaveAttribute("rel", "noopener noreferrer")
        expect(within(menu).getByRole("menuitem", { name: /^Novas\s*,\s*3$/ })).toBeInTheDocument()
        const audit = within(menu).getByRole("menuitem", { name: /Auditoria/ })
        expect(audit).toHaveAttribute("aria-disabled", "true")
        expect(audit).toHaveAccessibleDescription("Disponível para o perfil Gestor")
        expect(within(menu).getByText("Disponível para o perfil Gestor")).toBeVisible()
      })
    })

    describe('railGroups="expand"', () => {
      const tree: AppShellItem[] = [
        { id: "inicio", label: "Início", icon: LayoutDashboard, href: "#inicio" },
        {
          id: "servicos",
          label: "Serviços",
          icon: FileText,
          items: [
            { id: "comercial", label: "Comercial", href: "#comercial" },
            { id: "contratos", label: "Contratos", href: "#contratos" },
          ],
        },
        {
          type: "section",
          id: "admin",
          label: "Administração",
          items: [
            {
              id: "configuracoes",
              label: "Configurações",
              icon: Users,
              items: [{ id: "usuarios", label: "Usuários", href: "#usuarios" }],
            },
          ],
        },
      ]
      const onUsuarios = (item: AppShellItem) => item.id === "usuarios"

      it("expands the menu with only the clicked group open, even away from the current page", async () => {
        const onGroupClick = vi.fn()
        const items = tree.map((item) =>
          item.id === "servicos" ? { ...item, onClick: onGroupClick } : item,
        )
        const { root, aside } = renderShell({
          railGroups: "expand",
          items,
          isActive: onUsuarios,
        })
        expect(root).toHaveAttribute("data-state", "collapsed")
        const railGroup = within(aside).getByRole("button", { name: "Serviços" })
        // A button that expands, not a menu.
        expect(railGroup).not.toHaveAttribute("aria-haspopup")
        expect(railGroup).toHaveAttribute("aria-expanded", "false")

        await userEvent.click(railGroup)
        expect(screen.queryByRole("menu")).not.toBeInTheDocument()
        expect(root).toHaveAttribute("data-state", "expanded")
        expect(window.localStorage.getItem(STORAGE_KEY)).toBe("false")
        expect(onGroupClick).toHaveBeenCalledTimes(1)

        const servicos = within(aside).getByRole("button", { name: "Serviços" })
        expect(servicos).toHaveAttribute("aria-expanded", "true")
        expect(servicos).toHaveFocus()
        expect(within(aside).getByRole("link", { name: "Comercial" })).toBeInTheDocument()
        // The group of the current page closes, and stands for it.
        const configuracoes = within(aside).getByRole("button", { name: "Configurações" })
        expect(configuracoes).toHaveAttribute("aria-expanded", "false")
        expect(configuracoes).toHaveAttribute("aria-current", "true")
        expect(within(aside).queryByRole("link", { name: "Usuários" })).not.toBeInTheDocument()
      })

      it("works from the keyboard and for a group inside a section", async () => {
        const { aside } = renderShell({ railGroups: "expand", items: tree, isActive: onUsuarios })
        const railGroup = within(aside).getByRole("button", { name: "Configurações" })
        act(() => railGroup.focus())
        await userEvent.keyboard("{Enter}")
        const configuracoes = within(aside).getByRole("button", { name: "Configurações" })
        expect(configuracoes).toHaveAttribute("aria-expanded", "true")
        expect(configuracoes).toHaveFocus()
        expect(within(aside).getByRole("link", { name: "Usuários" })).toHaveAttribute(
          "aria-current",
          "page",
        )
        expect(within(aside).getByRole("button", { name: "Serviços" })).toHaveAttribute(
          "aria-expanded",
          "false",
        )
      })

      it("keeps the groups the person chose when the menu is collapsed and expanded again", async () => {
        const { aside } = renderShell({ railGroups: "expand", items: tree })
        await userEvent.click(within(aside).getByRole("button", { name: "Serviços" }))
        await userEvent.click(within(aside).getByRole("button", { name: "Recolher menu" }))
        await userEvent.click(within(aside).getByRole("button", { name: "Expandir menu" }))
        expect(within(aside).getByRole("button", { name: "Serviços" })).toHaveAttribute(
          "aria-expanded",
          "true",
        )
        expect(within(aside).getByRole("button", { name: "Configurações" })).toHaveAttribute(
          "aria-expanded",
          "false",
        )
      })

      it("asks a controlled parent to expand, and focuses nothing when it keeps the rail", async () => {
        const onCollapsedChange = vi.fn()
        const { aside, rerender } = renderShell({
          railGroups: "expand",
          items: tree,
          collapsed: true,
          onCollapsedChange,
        })
        await userEvent.click(within(aside).getByRole("button", { name: "Serviços" }))
        expect(onCollapsedChange).toHaveBeenCalledWith(false)
        expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull()

        // The parent expands later, from the collapse button: no focus jump.
        rerender(
          <AppShell items={tree} railGroups="expand" collapsed={false}>
            <p>Conteúdo da página</p>
          </AppShell>,
        )
        expect(within(aside).getByRole("button", { name: "Serviços" })).not.toHaveFocus()
      })

      it("leaves the mobile menu as it is: every group in place", async () => {
        installMatchMedia(true)
        renderShell({ railGroups: "expand", items: tree, isActive: onUsuarios })
        const menu = await openMobileMenu()
        expect(within(menu).getByRole("button", { name: "Serviços" })).toHaveAttribute(
          "aria-expanded",
          "false",
        )
        expect(within(menu).getByRole("link", { name: "Usuários" })).toBeInTheDocument()
      })
    })

    describe("openGroups (controlled)", () => {
      const tree: AppShellItem[] = [
        {
          id: "servicos",
          label: "Serviços",
          items: [{ id: "comercial", label: "Comercial", href: "#comercial" }],
        },
        {
          id: "configuracoes",
          label: "Configurações",
          defaultOpen: true,
          items: [{ id: "usuarios", label: "Usuários", href: "#usuarios" }],
        },
      ]

      it("shows the groups the parent says, and a missing one falls back to defaultOpen", () => {
        const { aside } = renderShell({
          defaultCollapsed: false,
          items: tree,
          openGroups: { servicos: true },
        })
        expect(within(aside).getByRole("link", { name: "Comercial" })).toBeInTheDocument()
        expect(within(aside).getByRole("link", { name: "Usuários" })).toBeInTheDocument()
      })

      it("reports a click and waits for the parent", async () => {
        const onOpenGroupsChange = vi.fn()
        const { aside } = renderShell({
          defaultCollapsed: false,
          items: tree,
          openGroups: {},
          onOpenGroupsChange,
        })
        await userEvent.click(within(aside).getByRole("button", { name: "Configurações" }))
        expect(onOpenGroupsChange).toHaveBeenLastCalledWith({ configuracoes: false })
        // Refused: still open.
        expect(within(aside).getByRole("link", { name: "Usuários" })).toBeInTheDocument()
      })

      it('reports every group when a rail group expands the menu (railGroups="expand")', async () => {
        const onOpenGroupsChange = vi.fn()
        const { aside } = renderShell({
          railGroups: "expand",
          items: tree,
          openGroups: {},
          onOpenGroupsChange,
        })
        await userEvent.click(within(aside).getByRole("button", { name: "Serviços" }))
        expect(onOpenGroupsChange).toHaveBeenLastCalledWith({
          servicos: true,
          configuracoes: false,
        })
      })

      it("lets a parent that resets the groups on every expansion keep the rail group's choice", async () => {
        const rail: AppShellItem[] = tree.map((item) => ({ ...item, icon: FileText }))
        function Shell() {
          const [open, setOpen] = React.useState<Record<string, boolean>>({})
          return (
            <AppShell
              items={rail}
              railGroups="expand"
              storageKey={false}
              openGroups={open}
              onOpenGroupsChange={setOpen}
              // Expanded by the button: every group back to its default.
              onCollapsedChange={(collapsed) => {
                if (!collapsed) setOpen({})
              }}
            />
          )
        }
        render(<Shell />)
        await userEvent.click(screen.getByRole("button", { name: "Serviços" }))
        expect(screen.getByRole("button", { name: "Serviços" })).toHaveAttribute(
          "aria-expanded",
          "true",
        )
        expect(screen.getByRole("button", { name: "Configurações" })).toHaveAttribute(
          "aria-expanded",
          "false",
        )

        await userEvent.click(screen.getByRole("button", { name: "Recolher menu" }))
        await userEvent.click(screen.getByRole("button", { name: "Expandir menu" }))
        expect(screen.getByRole("button", { name: "Configurações" })).toHaveAttribute(
          "aria-expanded",
          "true",
        )
      })

      it("lets the parent reset the groups to their defaults", async () => {
        function Shell() {
          const [open, setOpen] = React.useState<Record<string, boolean>>({})
          return (
            <>
              <button type="button" onClick={() => setOpen({})}>
                Padrão
              </button>
              <AppShell
                items={tree}
                defaultCollapsed={false}
                openGroups={open}
                onOpenGroupsChange={setOpen}
              />
            </>
          )
        }
        render(<Shell />)
        await userEvent.click(screen.getByRole("button", { name: "Configurações" }))
        expect(screen.queryByRole("link", { name: "Usuários" })).not.toBeInTheDocument()
        await userEvent.click(screen.getByRole("button", { name: "Padrão" }))
        expect(screen.getByRole("link", { name: "Usuários" })).toBeInTheDocument()
      })
    })

    it("renders an item without href as a button and fires onClick", async () => {
      const onClick = vi.fn()
      const { aside } = renderShell({
        defaultCollapsed: false,
        items: [{ id: "cfg", label: "Configurações", onClick }],
      })
      const button = within(aside).getByRole("button", { name: "Configurações" })
      expect(button.tagName).toBe("BUTTON")
      expect(button).toHaveClass("text-left")
      await userEvent.click(button)
      expect(onClick).toHaveBeenCalledTimes(1)
    })

    it("fires onClick on link items", async () => {
      const onClick = vi.fn()
      const { aside } = renderShell({
        defaultCollapsed: false,
        items: [{ id: "dash", label: "Dashboard", href: "#dash", onClick }],
      })
      await userEvent.click(within(aside).getByRole("link", { name: "Dashboard" }))
      expect(onClick).toHaveBeenCalledTimes(1)
    })

    it("disables a button item", () => {
      const { aside } = renderShell({
        defaultCollapsed: false,
        items: [{ id: "cfg", label: "Configurações", onClick: () => {}, disabled: true }],
      })
      expect(within(aside).getByRole("button", { name: "Configurações" })).toBeDisabled()
    })

    it("marks a disabled anchor and blocks its navigation", () => {
      const onClick = vi.fn()
      const { aside } = renderShell({
        defaultCollapsed: false,
        items: [{ id: "x", label: "Item X", href: "#x", disabled: true, onClick }],
      })
      const link = within(aside).getByText("Item X").closest("a") as HTMLAnchorElement
      expect(link).toHaveAttribute("aria-disabled", "true")
      expect(link).toHaveAttribute("tabindex", "-1")
      expect(link).not.toHaveAttribute("href")
      const event = new MouseEvent("click", { bubbles: true, cancelable: true })
      const preventDefault = vi.spyOn(event, "preventDefault")
      link.dispatchEvent(event)
      expect(preventDefault).toHaveBeenCalled()
      expect(onClick).not.toHaveBeenCalled()
    })

    describe("href protocol safety", () => {
      beforeEach(() => {
        vi.spyOn(console, "warn").mockImplementation(() => {})
      })

      it("renders javascript: hrefs as a button", () => {
        const { aside } = renderShell({
          defaultCollapsed: false,
          items: [{ id: "evil", label: "Evil", href: "javascript:alert(document.cookie)" }],
        })
        const evil = within(aside).getByText("Evil")
        expect(evil.closest("a")).toBeNull()
        expect(evil.closest("button")).not.toBeNull()
      })

      it("blocks vbscript: and file: hrefs", () => {
        const { aside } = renderShell({
          defaultCollapsed: false,
          items: [
            { id: "vbs", label: "VBS", href: "vbscript:msgbox" },
            { id: "file", label: "File", href: "file:///etc/passwd" },
          ],
        })
        expect(aside.querySelectorAll("nav a")).toHaveLength(0)
      })

      it("keeps mailto: and tel: hrefs as anchors", () => {
        const { aside } = renderShell({
          defaultCollapsed: false,
          items: [
            { id: "mail", label: "Email", href: "mailto:foo@bar.com" },
            { id: "tel", label: "Phone", href: "tel:+5511999999999" },
          ],
        })
        expect(within(aside).getByText("Email").closest("a")).not.toBeNull()
        expect(within(aside).getByText("Phone").closest("a")).not.toBeNull()
      })

      it("still fires onClick from the button fallback", async () => {
        const onClick = vi.fn()
        const { aside } = renderShell({
          defaultCollapsed: false,
          items: [{ id: "evil", label: "Evil", href: "javascript:alert(1)", onClick }],
        })
        await userEvent.click(within(aside).getByText("Evil"))
        expect(onClick).toHaveBeenCalledTimes(1)
      })

      it("warns in dev when an unsafe href is blocked", () => {
        renderShell({
          defaultCollapsed: false,
          items: [{ id: "evil", label: "Evil", href: "javascript:void(0)" }],
        })
        const message = String(vi.mocked(console.warn).mock.calls[0]?.[0] ?? "")
        expect(message).toContain("[AppShell]")
        expect(message).toContain("javascript:void(0)")
      })

      it("does not warn for safe or empty hrefs", () => {
        renderShell({
          defaultCollapsed: false,
          items: [
            { id: "ok", label: "Ok", href: "#ok" },
            { id: "empty", label: "Vazio", href: "" },
          ],
        })
        expect(console.warn).not.toHaveBeenCalled()
      })
    })
  })

  describe("router links", () => {
    it("renders link items through renderLink with everything the link needs", () => {
      const renderLink = vi.fn(({ href, ...props }: RenderLinkProps) => (
        <a data-router-link={href} href={href} {...props} />
      ))
      const { aside } = renderShell({
        defaultCollapsed: false,
        renderLink,
        isActive: (item) => item.id === "dash",
      })
      const dash = within(aside).getByRole("link", { name: "Dashboard" })
      expect(dash).toHaveAttribute("data-router-link", "#dash")
      expect(dash).toHaveAttribute("aria-current", "page")
      expect(dash).toHaveAttribute("data-slot", "app-shell-item")
      const props = renderLink.mock.calls[0]![0]
      expect(props.className).toContain("rounded-element")
      expect(typeof props.onClick).toBe("function")
    })

    it("marks the active item with aria-current whatever element it is", () => {
      const { aside } = renderShell({
        defaultCollapsed: false,
        isActive: (item) => item.id === "cfg" || item.id === "group",
        items: [
          { id: "group", label: "Propostas", items: [{ id: "p", label: "Pendentes" }] },
          { id: "cfg", label: "Configurações", onClick: () => {} },
        ],
      })
      expect(within(aside).getByRole("button", { name: "Configurações" })).toHaveAttribute(
        "aria-current",
        "page",
      )
      expect(within(aside).getByRole("button", { name: "Propostas" })).toHaveAttribute(
        "aria-current",
        "page",
      )
    })

    it("passes the click event to onClick so the app can stop the link", async () => {
      const onClick = vi.fn((event: React.MouseEvent<HTMLElement>) => event.preventDefault())
      const { aside } = renderShell({
        defaultCollapsed: false,
        items: [{ id: "dash", label: "Dashboard", href: "#dash", onClick }],
      })
      await userEvent.click(within(aside).getByRole("link", { name: "Dashboard" }))
      expect(onClick).toHaveBeenCalledTimes(1)
      const event = onClick.mock.calls[0]![0]
      expect(event.type).toBe("click")
      expect(event.defaultPrevented).toBe(true)
    })

    it("leaves a Ctrl/⌘-click to the browser: the menu stays open and onClick is not called", async () => {
      installMatchMedia(true)
      const onClick = vi.fn()
      renderShell({ items: [{ id: "dash", label: "Dashboard", href: "#dash", onClick }] })
      const menu = await openMobileMenu()
      const link = within(menu).getByRole("link", { name: "Dashboard" })
      for (const modifier of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }]) {
        fireEvent.click(link, modifier)
      }
      expect(onClick).not.toHaveBeenCalled()
      expect(screen.getByRole("dialog", { name: "Menu" })).toBeInTheDocument()
    })
  })

  describe("mobile menu", () => {
    it("shows the brand in the mobile bar", () => {
      const { mobileBar } = renderShell({
        brand: <span data-testid="m-brand">D</span>,
        brandText: "Dash",
      })
      expect(within(mobileBar).getByTestId("m-brand")).toBeInTheDocument()
      expect(within(mobileBar).getByText("Dash")).toBeInTheDocument()
    })

    it("opens a dialog with the items, always expanded", async () => {
      installMatchMedia(true)
      renderShell({ defaultCollapsed: true })
      const trigger = screen.getByRole("button", { name: "Abrir menu" })
      expect(trigger).toHaveAttribute("aria-expanded", "false")

      const menu = await openMobileMenu()
      expect(trigger).toHaveAttribute("aria-expanded", "true")
      expect(within(menu).getByRole("navigation", { name: "Navegação principal" })).toBeVisible()
      expect(within(menu).getByText("Dashboard")).toBeInTheDocument()
      expect(within(menu).getByText("Dashboard").closest("a")).toHaveClass("min-h-11")
    })

    it("renders the brand, the brand text and the footer inside the menu", async () => {
      installMatchMedia(true)
      renderShell({
        brand: <span data-testid="brand">D</span>,
        brandText: "Dash",
        footer: <FooterProbe />,
      })
      const menu = await openMobileMenu()
      expect(within(menu).getByTestId("brand")).toBeInTheDocument()
      expect(within(menu).getByText("Dash")).toBeInTheDocument()
      // Desktop is collapsed by default, but the menu is the expanded layout.
      expect(within(menu).getByTestId("footer-probe")).toHaveAttribute("data-collapsed", "false")
    })

    it("closes after a link is chosen", async () => {
      installMatchMedia(true)
      renderShell()
      const menu = await openMobileMenu()
      await userEvent.click(within(menu).getByRole("link", { name: "Usuários" }))
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })

    it("closes after an action item and fires its onClick", async () => {
      installMatchMedia(true)
      const onClick = vi.fn()
      renderShell({ items: [{ id: "cfg", label: "Configurações", onClick }] })
      const menu = await openMobileMenu()
      await userEvent.click(within(menu).getByRole("button", { name: "Configurações" }))
      expect(onClick).toHaveBeenCalledTimes(1)
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })

    it("stays open when a group is toggled and closes on its child link", async () => {
      installMatchMedia(true)
      renderShell({
        items: [
          {
            id: "propostas",
            label: "Propostas",
            items: [{ id: "pendentes", label: "Pendentes", href: "#pendentes" }],
          },
        ],
      })
      const menu = await openMobileMenu()
      await userEvent.click(within(menu).getByRole("button", { name: "Propostas" }))
      expect(screen.getByRole("dialog", { name: "Menu" })).toBeInTheDocument()
      const child = within(menu).getByRole("link", { name: "Pendentes" })
      expect(child).toHaveClass("min-h-11")
      await userEvent.click(child)
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })

    it("closes from the close button and returns focus to the trigger", async () => {
      installMatchMedia(true)
      renderShell()
      const menu = await openMobileMenu()
      await userEvent.click(within(menu).getByRole("button", { name: "Fechar menu" }))
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
      expect(screen.getByRole("button", { name: "Abrir menu" })).toHaveFocus()
    })

    it("closes on Escape", async () => {
      installMatchMedia(true)
      renderShell()
      await openMobileMenu()
      await userEvent.keyboard("{Escape}")
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })

    it("calls onBrandClick from the menu and closes it", async () => {
      installMatchMedia(true)
      const onBrandClick = vi.fn()
      renderShell({ brand: <span>D</span>, onBrandClick })
      const menu = await openMobileMenu()
      await userEvent.click(within(menu).getByRole("button", { name: "Voltar" }))
      expect(onBrandClick).toHaveBeenCalledTimes(1)
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })

    it("calls onBrandClick from the mobile bar", async () => {
      installMatchMedia(true)
      const onBrandClick = vi.fn()
      const { mobileBar } = renderShell({ brand: <span>D</span>, onBrandClick })
      await userEvent.click(within(mobileBar).getByRole("button", { name: "Voltar" }))
      expect(onBrandClick).toHaveBeenCalledTimes(1)
    })

    it("closes through useAppShell().closeMenu", async () => {
      installMatchMedia(true)
      renderShell({ footer: <FooterProbe /> })
      const menu = await openMobileMenu()
      await userEvent.click(within(menu).getByRole("button", { name: "Fechar pelo footer" }))
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })

    it("closes when the viewport grows past the breakpoint", async () => {
      const media = installMatchMedia(true)
      renderShell()
      await openMobileMenu()
      media.setMobile(false)
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })
  })

  describe("labels", () => {
    it("ships pt-BR defaults", () => {
      expect(defaultAppShellLabels).toEqual({
        skipToContent: "Pular para o conteúdo",
        navigation: "Navegação principal",
        menu: "Menu",
        openMenu: "Abrir menu",
        closeMenu: "Fechar menu",
        collapse: "Recolher menu",
        expand: "Expandir menu",
        brandAction: "Voltar",
        useDarkTheme: "Usar tema escuro",
        useLightTheme: "Usar tema claro",
        signOut: "Sair",
      })
    })

    it("overrides any label", async () => {
      installMatchMedia(true)
      const { aside } = renderShell({
        brand: <span>D</span>,
        onBrandClick: () => {},
        labels: {
          skipToContent: "Ir ao conteúdo",
          navigation: "Seções",
          menu: "Navegação",
          openMenu: "Mostrar menu",
          closeMenu: "Esconder menu",
          expand: "Abrir trilho",
          brandAction: "Início",
        },
      })
      expect(screen.getByRole("link", { name: "Ir ao conteúdo" })).toBeInTheDocument()
      expect(within(aside).getByRole("button", { name: "Abrir trilho" })).toBeInTheDocument()
      expect(within(aside).getByRole("button", { name: "Início" })).toBeInTheDocument()

      await userEvent.click(screen.getByRole("button", { name: "Mostrar menu" }))
      const menu = screen.getByRole("dialog", { name: "Navegação" })
      expect(within(menu).getByRole("button", { name: "Esconder menu" })).toBeInTheDocument()
      // Below 768px the navigation lives in the menu dialog only.
      expect(within(menu).getByRole("navigation", { name: "Seções" })).toBeInTheDocument()
    })

    it("overrides the collapse label", () => {
      const { aside } = renderShell({
        defaultCollapsed: false,
        labels: { collapse: "Fechar trilho" },
      })
      expect(within(aside).getByRole("button", { name: "Fechar trilho" })).toBeInTheDocument()
    })
  })
})

// The aside is hidden below 768px but stayed mounted: the footer (and the
// navigation, with the app's links) mounted there and again in the open
// menu. A footer that fetches the account, polls or registers shortcuts ran
// twice.
describe("AppShell: loading", () => {
  beforeEach(() => {
    installMatchMedia(false)
  })
  afterEach(() => {
    window.matchMedia = originalMatchMedia
  })

  const loadingItems: AppShellItem[] = [
    ...items,
    {
      id: "cad",
      type: "section",
      label: "Cadastros",
      items: [{ id: "forn", label: "Fornecedores", icon: FileText, href: "#forn" }],
    },
  ]

  it("turns the shell's own parts into skeletons, out of the tab order", () => {
    const { aside, mobileBar } = renderShell({
      loading: true,
      items: loadingItems,
      brandText: "Vértice",
      defaultCollapsed: false,
    })
    // Nothing to reach yet: no links, no collapse button, no menu button.
    expect(within(aside).queryAllByRole("link")).toHaveLength(0)
    expect(screen.queryByRole("button", { name: "Recolher menu" })).toBeNull()
    expect(within(mobileBar).queryByRole("button", { name: "Abrir menu" })).toBeNull()
    // Each label is a bar the width of the words, hidden from screen readers.
    const bars = [...aside.querySelectorAll('[data-slot="skeleton-text"]')].map(
      (bar) => bar.textContent,
    )
    expect(bars).toEqual([
      "Vértice",
      "Dashboard",
      "Usuários",
      "Cadastros",
      "Fornecedores",
      "Recolher menu",
    ])
    expect(aside.querySelector('[data-slot="app-shell-loading-items"]')).toHaveAttribute(
      "aria-hidden",
      "true",
    )
    expect(aside.querySelector('[data-slot="app-shell-collapse"]')).toHaveAttribute(
      "aria-hidden",
      "true",
    )
    expect(mobileBar.querySelector('[data-slot="skeleton-text"]')).toHaveTextContent("Vértice")
  })

  it("on the rail, only icon blocks and the section dividers", () => {
    const { aside } = renderShell({ loading: true, items: loadingItems, defaultCollapsed: true })
    expect(aside.querySelectorAll('[data-slot="skeleton-text"]')).toHaveLength(0)
    expect(aside.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThanOrEqual(4)
  })

  it("leaves a brandText that is not text as it is", () => {
    const { aside } = renderShell({
      loading: true,
      brandText: <span>Marca</span>,
      defaultCollapsed: false,
    })
    expect(within(aside).getByText("Marca")).toBeInTheDocument()
  })

  it("comes back whole when loading ends", () => {
    const { rerender } = render(
      <AppShell items={items} loading defaultCollapsed={false}>
        <p>Página</p>
      </AppShell>,
    )
    expect(screen.queryByRole("link", { name: "Dashboard" })).toBeNull()
    rerender(
      <AppShell items={items} defaultCollapsed={false}>
        <p>Página</p>
      </AppShell>,
    )
    expect(screen.getByRole("link", { name: "Dashboard" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Recolher menu" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Abrir menu" })).toBeInTheDocument()
    expect(document.querySelectorAll('[data-slot="skeleton-text"]')).toHaveLength(0)
  })
})

describe("AppShell: the footer and the navigation mount once", () => {
  let mounted = 0
  let links = 0
  function Footer() {
    React.useEffect(() => {
      mounted++
      return () => {
        mounted--
      }
    }, [])
    return <span>Conta</span>
  }
  function Link({ href, children, ...rest }: RenderLinkProps) {
    React.useEffect(() => {
      links++
      return () => {
        links--
      }
    }, [])
    return (
      <a href={href} {...rest}>
        {children}
      </a>
    )
  }
  const shell = () => (
    <LinkProvider renderLink={(props) => <Link {...props} />}>
      <AppShell
        items={[{ id: "a", label: "Leads", href: "/leads" }]}
        footer={<Footer />}
        storageKey={false}
      >
        conteúdo
      </AppShell>
    </LinkProvider>
  )

  beforeEach(() => {
    mounted = 0
    links = 0
    window.localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("on desktop: one footer and one set of links", () => {
    installMatchMedia(false)
    render(shell())
    expect(mounted).toBe(1)
    expect(links).toBe(1)
  })

  it("on mobile: none with the menu closed, one with it open", async () => {
    installMatchMedia(true)
    render(shell())
    expect(mounted).toBe(0)
    expect(links).toBe(0)
    await userEvent.click(screen.getByRole("button", { name: "Abrir menu" }))
    expect(mounted).toBe(1)
    expect(links).toBe(1)
    await userEvent.click(screen.getByRole("button", { name: "Fechar menu" }))
    expect(mounted).toBe(0)
  })
})
