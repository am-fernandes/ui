import { act, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type * as React from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { createTheme } from "@/hooks/use-theme"
import { Calendar } from "../forms/calendar"
import { Combobox } from "../forms/combobox"
import { DateRangePicker } from "../forms/date-range-picker"
import { AppShell } from "../navigation/app-shell"
import { Breadcrumb } from "../navigation/breadcrumb"
import { Pagination } from "../navigation/pagination"
import { useLibraryLabels } from "../primitives/_internal/library-labels"
import { Badge } from "../primitives/badge"
import { Button } from "../primitives/button"
import { Input } from "../primitives/input"
import { AlertDialog } from "./alert-dialog"
import { Collapsible } from "./collapsible"
import { Dialog } from "./dialog"
import { Sheet } from "./sheet"
import { toast } from "./sonner"
import { UIProvider } from "./ui-provider"

function mockMatchMedia(dark: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: () => ({
      matches: dark,
      media: "(prefers-color-scheme: dark)",
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }),
  })
}

describe("UIProvider", () => {
  beforeEach(() => {
    window.localStorage.clear()
    document.documentElement.classList.remove("dark")
    mockMatchMedia(false)
  })

  afterEach(() => {
    act(() => {
      toast.dismiss()
    })
    window.localStorage.clear()
    document.documentElement.classList.remove("dark")
    vi.restoreAllMocks()
  })

  it("installs the theme store, shares it with AppShell and mounts Toaster + TitleTooltips", async () => {
    const theme = createTheme({ storageKey: "test:ui-provider-theme" })
    window.localStorage.setItem("test:ui-provider-theme", "dark")

    render(
      <UIProvider theme={theme}>
        <AppShell items={[{ id: "a", label: "Início", href: "#a" }]} defaultCollapsed={false}>
          <button type="button" title="Dica global">
            Ação
          </button>
        </AppShell>
      </UIProvider>,
    )

    // Theme was installed automatically from the custom key.
    expect(document.documentElement.classList.contains("dark")).toBe(true)

    // AppShell inherited the same Theme store without passing `theme={theme}` again.
    await userEvent.click(screen.getByRole("button", { name: "Usar tema claro" }))
    expect(document.documentElement.classList.contains("dark")).toBe(false)
    expect(window.localStorage.getItem("test:ui-provider-theme")).toBe("light")

    // Toaster is mounted and receives toast() calls.
    act(() => {
      toast.success("Salvo pelo provider")
    })
    expect(await screen.findByText("Salvo pelo provider")).toBeInTheDocument()

    // TitleTooltips is mounted and intercepts native titles.
    const action = screen.getByRole("button", { name: "Ação" })
    await userEvent.hover(action)
    expect(action).toHaveAttribute("title", "")
  })

  it("allows disabling theme installation, toaster and titleTooltips individually", () => {
    document.documentElement.classList.add("dark")
    render(
      <UIProvider theme={false} toaster={false} titleTooltips={false}>
        <span title="Permanece nativo">Termo</span>
      </UIProvider>,
    )
    // External theme manager owns <html>.dark: untouched.
    expect(document.documentElement.classList.contains("dark")).toBe(true)
    const term = screen.getByText("Termo")
    const event = new MouseEvent("pointerover", { bubbles: true })
    Object.defineProperty(event, "pointerType", { value: "mouse" })
    act(() => {
      term.dispatchEvent(event)
    })
    expect(term).toHaveAttribute("title", "Permanece nativo")
  })

  it("a nested UIProvider keeps one toaster and one theme, and warns about the theme it ignores", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const other = createTheme({ storageKey: "outro:tema" })
    const install = vi.spyOn(other, "installTheme")
    render(
      <UIProvider>
        <UIProvider theme={other}>
          <span>conteúdo</span>
        </UIProvider>
      </UIProvider>,
    )
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("`theme`"))
    expect(install).not.toHaveBeenCalled()
    act(() => {
      toast("aninhado")
    })
    await screen.findByText("aninhado")
    expect(screen.getAllByText("aninhado")).toHaveLength(1)
  })

  it("a nested UIProvider passes on its labels and renderLink to what it wraps", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    render(
      <UIProvider labels={{ pagination: { previous: "Anterior", next: "Seguinte" } }}>
        <Pagination page={1} totalPages={3} onPageChange={() => {}} />
        <section aria-label="Embutido">
          <UIProvider
            labels={{ pagination: { next: "Next" } }}
            renderLink={({ href, ...props }) => (
              <a data-router-link={href} href={href} {...props} />
            )}
          >
            <Pagination page={1} totalPages={3} onPageChange={() => {}} />
            <Button href="/propostas">Propostas</Button>
          </UIProvider>
        </section>
      </UIProvider>,
    )
    const inner = within(screen.getByRole("region", { name: "Embutido" }))
    // The inner `next` wins; `previous` comes from the outer provider.
    expect(inner.getByRole("button", { name: "Next" })).toBeInTheDocument()
    expect(inner.getByRole("button", { name: "Anterior" })).toBeInTheDocument()
    expect(inner.getByRole("link", { name: "Propostas" })).toHaveAttribute(
      "data-router-link",
      "/propostas",
    )
    // Outside it, the outer texts.
    expect(screen.getAllByRole("button", { name: "Seguinte" })).toHaveLength(1)
    // Only texts and links: nothing ignored, nothing to warn about.
    expect(warn).not.toHaveBeenCalled()
    warn.mockRestore()
  })

  it("a nested UIProvider merges labels in depth and keeps the outer text over undefined", () => {
    function Probe({ name }: { name: "dataTable" | "pagination" }) {
      return <output aria-label={name}>{JSON.stringify(useLibraryLabels(name))}</output>
    }
    render(
      <UIProvider
        labels={{
          dataTable: { search: "Procurar", pagination: { previous: "Voltar" } },
          pagination: { previous: "Anterior" },
        }}
      >
        <UIProvider
          labels={{
            dataTable: { search: undefined, pagination: { next: "Avançar" } },
            pagination: undefined,
          }}
        >
          <Probe name="dataTable" />
          <Probe name="pagination" />
        </UIProvider>
      </UIProvider>,
    )
    const read = (name: string) =>
      JSON.parse(screen.getByRole("status", { name }).textContent ?? "")
    expect(read("dataTable")).toEqual({
      search: "Procurar",
      pagination: { previous: "Voltar", next: "Avançar" },
    })
    expect(read("pagination")).toEqual({ previous: "Anterior" })
  })

  // The root spread the app's validation texts over the library's, undefined
  // included: a missing key of an i18n map put `undefined` where a function
  // was, and the invalid field threw "labels.patternMismatch is not a function".
  describe("validation texts the app leaves undefined, at the root", () => {
    function Form({
      validation,
      children,
    }: {
      validation: Partial<Record<"patternMismatch" | "valueMissing", undefined>>
      children: React.ReactNode
    }) {
      return (
        <UIProvider toaster={false} titleTooltips={false} theme={false} labels={{ validation }}>
          <form onSubmit={(event) => event.preventDefault()}>
            {children}
            <button type="submit">Enviar</button>
          </form>
        </UIProvider>
      )
    }
    const field = (name: string) => screen.getByRole("textbox", { name: new RegExp(`^${name}`) })

    it("keep the library's texts on submit", async () => {
      const user = userEvent.setup()
      render(
        <Form validation={{ patternMismatch: undefined, valueMissing: undefined }}>
          <Input label="CEP" pattern="\d{5}" defaultValue="abc" />
          <Input label="Nome" required />
        </Form>,
      )
      await user.click(screen.getByRole("button", { name: "Enviar" }))
      expect(field("CEP")).toHaveAccessibleDescription("Use o formato pedido.")
      expect(field("Nome")).toHaveAccessibleDescription("Preencha este campo.")
    })

    // The field rechecks itself when left, while rendering: the throw took
    // the whole app down, a blank screen.
    it("keep them when a field is fixed and left", async () => {
      const user = userEvent.setup()
      render(
        <Form validation={{ patternMismatch: undefined }}>
          <Input label="Código" pattern="\d{3}" required />
        </Form>,
      )
      await user.click(screen.getByRole("button", { name: "Enviar" }))
      expect(field("Código")).toHaveAccessibleDescription("Preencha este campo.")
      await user.type(field("Código"), "abc")
      await user.tab()
      expect(field("Código")).toHaveAccessibleDescription("Use o formato pedido.")
    })
  })

  it("renderLink reaches every link of the library, given once at the root", () => {
    render(
      <UIProvider
        renderLink={({ href, ...props }) => <a data-router-link={href} href={href} {...props} />}
      >
        <Button href="/propostas">Propostas</Button>
        <Badge href="/tag">Tag</Badge>
        <Breadcrumb items={[{ label: "Início", href: "/" }, { label: "Lead" }]} />
      </UIProvider>,
    )
    for (const [name, href] of [
      ["Propostas", "/propostas"],
      ["Tag", "/tag"],
      ["Início", "/"],
    ]) {
      expect(screen.getByRole("link", { name })).toHaveAttribute("data-router-link", href)
    }
  })

  it("labels: the app's texts for every component, once at the root; a component's own prop wins", () => {
    render(
      <UIProvider
        toaster={false}
        titleTooltips={false}
        labels={{ breadcrumb: { navigation: "Breadcrumb" }, textarea: {} }}
      >
        <Breadcrumb items={[{ label: "Início", href: "/" }, { label: "Lead" }]} />
        <Breadcrumb
          items={[{ label: "Início", href: "/" }, { label: "Proposta" }]}
          labels={{ navigation: "Caminho" }}
        />
      </UIProvider>,
    )
    expect(screen.getByRole("navigation", { name: "Breadcrumb" })).toBeInTheDocument()
    expect(screen.getByRole("navigation", { name: "Caminho" })).toBeInTheDocument()
  })

  it("labels: the modals, Collapsible, Combobox and DateRangePicker read the app's texts too", () => {
    render(
      <UIProvider
        toaster={false}
        titleTooltips={false}
        labels={{
          dialog: { close: "Close" },
          alertDialog: { confirm: "Confirm", cancel: "Cancel" },
          collapsible: { toggle: "Toggle section" },
          combobox: { selectedCount: (n) => `${n} chosen` },
          dateRangePicker: { placeholder: "Pick a period" },
        }}
      >
        <Dialog open title="Proposta" />
        <Sheet open title="Filtros" />
        <AlertDialog open title="Excluir?" onConfirm={() => {}} />
        <Collapsible>conteúdo</Collapsible>
        <Combobox
          multiple
          aria-label="Etapas"
          options={[
            { value: "a", label: "A" },
            { value: "b", label: "B" },
          ]}
          defaultValue={["a", "b"]}
          showBadges={false}
        />
        <DateRangePicker aria-label="Período" />
      </UIProvider>,
    )
    expect(screen.getAllByRole("button", { name: "Close", hidden: true })).toHaveLength(2)
    expect(screen.getByRole("button", { name: "Confirm", hidden: true })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Cancel", hidden: true })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Toggle section", hidden: true })).toBeInTheDocument()
    expect(screen.getByText("2 chosen")).toBeInTheDocument()
    expect(screen.getByText("Pick a period")).toBeInTheDocument()
  })

  it("labels.calendar reaches a Calendar with no labels of its own (and the ones in date fields)", () => {
    render(
      <UIProvider
        toaster={false}
        titleTooltips={false}
        labels={{
          calendar: { labelNext: () => "Next month", labelPrevious: () => "Previous month" },
        }}
      >
        <Calendar mode="single" />
      </UIProvider>,
    )
    expect(screen.getByRole("button", { name: "Next month" })).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "Previous month" })).toBeInTheDocument()
  })

  it("labels: a modal's own closeLabel, confirmLabel and triggerLabel still win", () => {
    render(
      <UIProvider
        toaster={false}
        titleTooltips={false}
        labels={{
          dialog: { close: "Close" },
          alertDialog: { confirm: "Confirm" },
          collapsible: { toggle: "Toggle section" },
        }}
      >
        <Dialog open title="Proposta" closeLabel="Fechar proposta" />
        <AlertDialog open title="Excluir?" confirmLabel="Excluir proposta" onConfirm={() => {}} />
        <Collapsible triggerLabel="Mostrar detalhes">conteúdo</Collapsible>
      </UIProvider>,
    )
    expect(
      screen.getByRole("button", { name: "Fechar proposta", hidden: true }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Excluir proposta", hidden: true }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Mostrar detalhes", hidden: true }),
    ).toBeInTheDocument()
  })

  it("themeStorageKey saves the choice under the app's own key, with one store per key", async () => {
    const user = userEvent.setup()
    const { rerender } = render(
      <UIProvider toaster={false} titleTooltips={false} themeStorageKey="meu-app:tema">
        <AppShell items={[]} account={{ name: "Ana", onSignOut: () => {} }}>
          <p>Conteúdo</p>
        </AppShell>
      </UIProvider>,
    )
    await user.click(screen.getAllByRole("button", { name: "Usar tema escuro" })[0] as HTMLElement)
    expect(window.localStorage.getItem("meu-app:tema")).toBe("dark")
    expect(window.localStorage.getItem("amf-ui:theme")).toBeNull()
    // A re-render keeps the same store: the choice is still applied.
    rerender(
      <UIProvider toaster={false} titleTooltips={false} themeStorageKey="meu-app:tema">
        <p>Conteúdo</p>
      </UIProvider>,
    )
    expect(document.documentElement).toHaveClass("dark")
  })
})
