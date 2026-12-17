import { act, fireEvent, render, screen } from "@testing-library/react"
import * as React from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { TitleTooltips } from "./title-tooltips"

// jsdom has no PointerEvent: a MouseEvent carries the pointer type instead.
function pointer(
  type: "pointerover" | "pointerout" | "pointerdown",
  target: EventTarget,
  { pointerType = "mouse", relatedTarget = null as EventTarget | null } = {},
) {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, relatedTarget })
  Object.defineProperty(event, "pointerType", { value: pointerType })
  act(() => {
    target.dispatchEvent(event)
  })
}

const wait = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms)
  })
/** The pointer rests on the element: the title is blanked right after the event. */
const hover = (target: EventTarget) => {
  pointer("pointerover", target)
  wait(0)
}
// MutationObserver records arrive in a microtask.
const flush = () => act(async () => {})
const tooltip = () => document.querySelector('[data-slot="tooltip-content"]')

function setup(ui: React.ReactNode) {
  return render(
    <>
      <TitleTooltips />
      {ui}
    </>,
  )
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe("TitleTooltips", () => {
  it("renders nothing until a title is shown", () => {
    const { container } = setup(null)
    expect(container).toBeEmptyDOMElement()
  })

  describe("under the pointer", () => {
    it("shows the title in the lib's tooltip after the Tooltip's wait, never the browser's", () => {
      setup(
        <button type="button" title="Excluir">
          <svg aria-hidden="true" />
        </button>,
      )
      const button = screen.getByRole("button", { name: "Excluir" })
      hover(button)
      // Blank at once: the browser has nothing to show.
      expect(button).toHaveAttribute("title", "")
      wait(199)
      expect(tooltip()).toBeNull()
      wait(1)
      expect(tooltip()).toHaveTextContent("Excluir")
      expect(tooltip()).toHaveClass("bg-primary", "text-xs", "rounded-element")
    })

    it("keeps an icon button named while its title is blank, and puts everything back on leaving", () => {
      setup(
        <button type="button" title="Excluir">
          <svg aria-hidden="true" />
        </button>,
      )
      const button = screen.getByRole("button", { name: "Excluir" })
      hover(button)
      expect(button).toHaveAttribute("aria-label", "Excluir")
      expect(screen.getByRole("button", { name: "Excluir" })).toBe(button)
      wait(200)
      hover(document.body)
      wait(150)
      expect(tooltip()).toBeNull()
      expect(button).toHaveAttribute("title", "Excluir")
      expect(button).not.toHaveAttribute("aria-label")
    })

    it("keeps a title that described a named element as its description", () => {
      setup(<span title="Maria Aparecida da Silva">Maria A.</span>)
      const name = screen.getByText("Maria A.")
      hover(name)
      expect(name).toHaveAttribute("aria-description", "Maria Aparecida da Silva")
      expect(name).not.toHaveAttribute("aria-label")
      hover(document.body)
      wait(150)
      expect(name).not.toHaveAttribute("aria-description")
    })

    it("treats text under aria-hidden as no name, and an image's alt as one", () => {
      setup(
        <>
          <button type="button" title="Fechar">
            <span aria-hidden="true">×</span>
          </button>
          <a href="/inicio" title="Página inicial">
            <img src="data:," alt="Logo" />
          </a>
          <img src="data:," alt="" title="Foto da obra" />
        </>,
      )
      const close = screen.getByRole("button", { name: "Fechar" })
      hover(close)
      expect(close).toHaveAttribute("aria-label", "Fechar")
      const link = screen.getByRole("link", { name: "Logo" })
      hover(link)
      expect(link).toHaveAttribute("aria-description", "Página inicial")
      const photo = document.querySelector('img[alt=""]') as HTMLImageElement
      hover(photo)
      expect(photo).toHaveAttribute("aria-label", "Foto da obra")
    })

    it("treats aria-label and aria-labelledby as a name of its own", () => {
      setup(
        <>
          <button type="button" title="Abre as opções" aria-labelledby="rotulo">
            <svg aria-hidden="true" />
          </button>
          <span id="rotulo">Opções</span>
          <button type="button" title="Remove o item" aria-label="Remover">
            <svg aria-hidden="true" />
          </button>
        </>,
      )
      const options = screen.getByRole("button", { name: "Opções" })
      hover(options)
      expect(options).toHaveAttribute("aria-description", "Abre as opções")
      const remove = screen.getByRole("button", { name: "Remover" })
      hover(remove)
      expect(remove).toHaveAttribute("aria-description", "Remove o item")
    })

    it("adds no description when the element already has one, and restores an empty aria-label", () => {
      setup(
        <>
          <button type="button" title="Salvar" aria-describedby="ajuda">
            Salvar
          </button>
          <span id="ajuda">Salva o rascunho</span>
          {/* biome-ignore lint/a11y/useValidAriaValues: an empty aria-label left by an app has to come back as it was */}
          <button type="button" title="Imprimir" aria-label="">
            <svg aria-hidden="true" />
          </button>
        </>,
      )
      const save = screen.getByText("Salvar")
      hover(save)
      expect(save).not.toHaveAttribute("aria-description")
      expect(save).not.toHaveAttribute("aria-label")
      const print = document.querySelector('[title="Imprimir"]') as HTMLElement
      hover(print)
      expect(print).toHaveAttribute("aria-label", "Imprimir")
      hover(document.body)
      wait(150)
      expect(print).toHaveAttribute("aria-label", "")
    })

    it("leaves an aria-label the app set meanwhile", async () => {
      setup(
        <button type="button" title="Excluir">
          <svg aria-hidden="true" />
        </button>,
      )
      const button = screen.getByRole("button")
      hover(button)
      button.setAttribute("aria-label", "Excluir item")
      hover(document.body)
      wait(150)
      expect(button).toHaveAttribute("aria-label", "Excluir item")
    })

    it("waits the library's 200ms, the same as Tooltip (no prop changes it)", () => {
      setup(<span title="Dica">Termo</span>)
      hover(screen.getByText("Termo"))
      wait(150)
      expect(tooltip()).toBeNull()
      wait(60)
      expect(tooltip()).toHaveTextContent("Dica")
      // @ts-expect-error the wait is the library's
      void (<TitleTooltips delayDuration={500} />)
    })

    it("opens the next one at once right after one closes, and waits again later", () => {
      setup(
        <>
          <span title="Primeira">A</span>
          <span title="Segunda">B</span>
          <span title="Terceira">C</span>
        </>,
      )
      hover(screen.getByText("A"))
      wait(200)
      hover(screen.getByText("B"))
      expect(tooltip()).toHaveTextContent("Segunda")
      expect(screen.getByText("A")).toHaveAttribute("title", "Primeira")
      hover(document.body)
      wait(150)
      expect(tooltip()).toBeNull()
      wait(300)
      hover(screen.getByText("C"))
      expect(tooltip()).toBeNull()
      wait(200)
      expect(tooltip()).toHaveTextContent("Terceira")
    })

    it("stays open across the element's children and while the pointer moves onto the tooltip", () => {
      setup(
        <div title="Card completo">
          <strong>Título</strong>
          <span>Resumo</span>
        </div>,
      )
      hover(screen.getByText("Título"))
      wait(200)
      hover(screen.getByText("Resumo"))
      hover(document.body)
      wait(100)
      hover(tooltip() as Element)
      wait(500)
      expect(tooltip()).toHaveTextContent("Card completo")
      hover(screen.getByText("Título"))
      wait(500)
      expect(tooltip()).toHaveTextContent("Card completo")
    })

    it("closes when the pointer leaves the window", () => {
      setup(<span title="Dica">Termo</span>)
      const term = screen.getByText("Termo")
      hover(term)
      wait(200)
      pointer("pointerout", term, { relatedTarget: term.parentElement })
      wait(150)
      expect(tooltip()).not.toBeNull()
      pointer("pointerout", term, { relatedTarget: null })
      wait(150)
      expect(tooltip()).toBeNull()
      expect(term).toHaveAttribute("title", "Dica")
    })

    it("hides on a press and keeps the title blank until the pointer leaves", () => {
      setup(
        <button type="button" title="Copiar">
          Copiar link
        </button>,
      )
      const button = screen.getByRole("button", { name: "Copiar link" })
      hover(button)
      wait(200)
      pointer("pointerdown", button)
      expect(tooltip()).toBeNull()
      expect(button).toHaveAttribute("title", "")
      hover(button)
      wait(500)
      expect(tooltip()).toBeNull()
      hover(document.body)
      wait(150)
      expect(button).toHaveAttribute("title", "Copiar")
    })

    it("closes on Escape, on scroll and on resize", () => {
      setup(<span title="Dica">Termo</span>)
      const term = screen.getByText("Termo")
      hover(term)
      wait(200)
      fireEvent.keyDown(document.body, { key: "Escape" })
      expect(tooltip()).toBeNull()

      hover(document.body)
      wait(450)
      hover(term)
      wait(200)
      fireEvent.scroll(document)
      expect(tooltip()).toBeNull()

      hover(document.body)
      wait(450)
      hover(term)
      wait(200)
      act(() => {
        window.dispatchEvent(new Event("resize"))
      })
      expect(tooltip()).toBeNull()
    })

    it("stays open on a scroll somewhere else, and closes on one that moves the element", () => {
      setup(
        <>
          <div data-testid="log">registro</div>
          <div data-testid="lista">
            <span title="Dica">Termo</span>
          </div>
        </>,
      )
      hover(screen.getByText("Termo"))
      wait(200)
      fireEvent.scroll(screen.getByTestId("log"))
      expect(tooltip()).toHaveTextContent("Dica")
      fireEvent.scroll(screen.getByTestId("lista"))
      expect(tooltip()).toBeNull()
    })

    it("keeps line breaks", () => {
      setup(<span title={"Linha 1\nLinha 2"}>Termo</span>)
      hover(screen.getByText("Termo"))
      wait(200)
      expect(tooltip()).toHaveClass("whitespace-pre-line")
      expect(tooltip()?.firstChild?.textContent).toBe("Linha 1\nLinha 2")
    })
  })

  describe("a title the app changes", () => {
    it("follows a new title while the pointer is on the element", async () => {
      setup(
        <button type="button" title="Seguir">
          <svg aria-hidden="true" />
        </button>,
      )
      const button = screen.getByRole("button")
      hover(button)
      wait(200)
      act(() => button.setAttribute("title", "Deixar de seguir"))
      await flush()
      expect(button).toHaveAttribute("title", "")
      expect(button).toHaveAttribute("aria-label", "Deixar de seguir")
      expect(tooltip()).toHaveTextContent("Deixar de seguir")
      hover(document.body)
      wait(150)
      expect(button).toHaveAttribute("title", "Deixar de seguir")
    })

    it("closes, and puts nothing back, when the app takes the title away", async () => {
      setup(<span title="Dica">Termo</span>)
      const term = screen.getByText("Termo")
      hover(term)
      wait(200)
      act(() => term.removeAttribute("title"))
      await flush()
      expect(tooltip()).toBeNull()
      expect(term).not.toHaveAttribute("aria-description")
      hover(document.body)
      wait(150)
      expect(term).not.toHaveAttribute("title")
    })

    it("opens nothing for a title that becomes empty before the wait ends", async () => {
      setup(<span title="Dica">Termo</span>)
      const term = screen.getByText("Termo")
      hover(term)
      act(() => term.removeAttribute("title"))
      await flush()
      wait(200)
      expect(tooltip()).toBeNull()
    })
  })

  describe("keyboard focus", () => {
    it("opens at once without touching the title, and closes on blur", () => {
      setup(
        <button type="button" title="Copiar">
          Copiar link
        </button>,
      )
      const button = screen.getByRole("button", { name: "Copiar link" })
      act(() => button.focus())
      expect(tooltip()).toHaveTextContent("Copiar")
      expect(button).toHaveAttribute("title", "Copiar")
      act(() => button.blur())
      expect(tooltip()).toBeNull()
    })

    it("follows the element when focusing it scrolled the page, instead of closing", () => {
      setup(
        <button type="button" title="Copiar">
          Copiar link
        </button>,
      )
      const button = screen.getByRole("button", { name: "Copiar link" })
      act(() => button.focus())
      // The browser scrolls a focused element into view right after focus.
      fireEvent.scroll(document)
      expect(tooltip()).toHaveTextContent("Copiar")
    })

    it("does not open for focus placed by code (no :focus-visible)", () => {
      setup(
        <button type="button" title="Copiar">
          Copiar link
        </button>,
      )
      const button = screen.getByRole("button", { name: "Copiar link" })
      const original = Element.prototype.matches
      const matches = vi.spyOn(Element.prototype, "matches").mockImplementation(function (
        this: Element,
        selector: string,
      ) {
        return selector === ":focus-visible" ? false : original.call(this, selector)
      })
      act(() => button.focus())
      matches.mockRestore()
      expect(tooltip()).toBeNull()
    })

    it("opens at once when the element under the pointer gets keyboard focus", () => {
      setup(
        <button type="button" title="Copiar">
          Copiar link
        </button>,
      )
      const button = screen.getByRole("button", { name: "Copiar link" })
      hover(button)
      expect(tooltip()).toBeNull()
      act(() => button.focus())
      expect(tooltip()).toHaveTextContent("Copiar")
      expect(button).toHaveAttribute("title", "")
    })

    // Chromium fires focusout when the focused element leaves the page;
    // Firefox and WebKit fire nothing (jsdom neither). The tooltip stayed
    // where the element had been, and a scroll threw it to the corner.
    it("closes when the focused element leaves the page (Firefox and WebKit fire no focusout)", async () => {
      let setRows: (rows: string[]) => void = () => {}
      function Rows() {
        const [rows, set] = React.useState(["1042"])
        setRows = set
        return rows.map((row) => (
          <div key={row}>
            <button type="button" title="Excluir linha">
              <svg aria-hidden="true" />
            </button>
          </div>
        ))
      }
      setup(<Rows />)
      act(() => screen.getByRole("button", { name: "Excluir linha" }).focus())
      expect(tooltip()).toHaveTextContent("Excluir linha")
      act(() => setRows([]))
      await flush()
      expect(tooltip()).toBeNull()
    })

    it("blanks the title when the pointer then rests on the focused element", () => {
      setup(
        <button type="button" title="Copiar">
          Copiar link
        </button>,
      )
      const button = screen.getByRole("button", { name: "Copiar link" })
      act(() => button.focus())
      hover(button)
      expect(button).toHaveAttribute("title", "")
      expect(tooltip()).toHaveTextContent("Copiar")
      // Blurring does not close what the pointer holds.
      act(() => button.blur())
      expect(tooltip()).not.toBeNull()
    })
  })

  describe("an element that leaves the page", () => {
    it("closes the tooltip under the pointer when a parent of the element is removed", async () => {
      let setShown: (shown: boolean) => void = () => {}
      function Row() {
        const [shown, set] = React.useState(true)
        setShown = set
        return shown ? (
          <div>
            <span title="Contrato assinado em 12/03">Assinado</span>
          </div>
        ) : null
      }
      setup(<Row />)
      hover(screen.getByText("Assinado"))
      wait(200)
      expect(tooltip()).toHaveTextContent("Contrato assinado em 12/03")
      act(() => setShown(false))
      await flush()
      expect(tooltip()).toBeNull()
    })
  })

  describe("keeps the browser's title", () => {
    it.each([
      ["a field", <input key="i" aria-label="CEP" title="Só números" />],
      ["a select", <select key="s" aria-label="UF" title="Estado" />],
      ["an iframe", <iframe key="f" title="Mapa" />],
      [
        "an element under data-native-title",
        <div key="d" data-native-title="">
          <span title="Nativo">Termo</span>
        </div>,
      ],
    ])("on %s", (_case, ui) => {
      setup(ui)
      const element = document.querySelector("[title]") as HTMLElement
      const title = element.getAttribute("title")
      hover(element)
      wait(500)
      expect(element).toHaveAttribute("title", title as string)
      expect(tooltip()).toBeNull()
    })

    it("passes over an SVG element's title to the HTML around it, as the browser does", () => {
      setup(
        <div title="Gráfico de vendas">
          <svg aria-hidden="true">
            <g data-testid="grupo">
              <rect width="10" height="10" />
            </g>
          </svg>
        </div>,
      )
      const group = screen.getByTestId("grupo")
      group.setAttribute("title", "Grupo")
      hover(group)
      wait(200)
      expect(group).toHaveAttribute("title", "Grupo")
      expect(tooltip()).toHaveTextContent("Gráfico de vendas")
    })

    it("under an empty title that hides its parent's", () => {
      setup(
        <div title="Fora">
          <span title="">Sem dica</span>
        </div>,
      )
      hover(screen.getByText("Sem dica"))
      wait(500)
      expect(tooltip()).toBeNull()
    })

    it("on touch, as the browser shows nothing there", () => {
      setup(<span title="Dica">Termo</span>)
      const term = screen.getByText("Termo")
      pointer("pointerover", term, { pointerType: "touch" })
      wait(500)
      expect(term).toHaveAttribute("title", "Dica")
      expect(tooltip()).toBeNull()
    })
  })

  describe("where the tooltip is rendered", () => {
    it("takes the dark theme from a dark part of the page", () => {
      setup(
        <section className="dark">
          <span title="Dica">Termo</span>
        </section>,
      )
      hover(screen.getByText("Termo"))
      wait(200)
      expect(tooltip()).toHaveClass("dark")
    })

    it("renders inside a modal, unless the modal clips", () => {
      setup(
        <>
          <div data-slot="dialog-content">
            <span title="No modal">Dentro</span>
          </div>
          <div data-slot="sheet-content" style={{ overflowY: "auto" }}>
            <span title="Na página">Cortaria</span>
          </div>
        </>,
      )
      hover(screen.getByText("Dentro"))
      wait(200)
      expect(tooltip()?.closest('[data-slot="dialog-content"]')).not.toBeNull()
      hover(screen.getByText("Cortaria"))
      expect(tooltip()).toHaveTextContent("Na página")
      expect(tooltip()?.closest('[data-slot="sheet-content"]')).toBeNull()
    })
  })

  describe("mounting", () => {
    it("lets the app's own pointer handlers read the title, and blanks it right after", () => {
      let seen: string | null = null
      setup(
        <span
          title="Dica"
          onPointerOver={(event) => {
            seen = event.currentTarget.title
          }}
        >
          Termo
        </span>,
      )
      const term = screen.getByText("Termo")
      pointer("pointerover", term)
      expect(seen).toBe("Dica")
      expect(term).toHaveAttribute("title", "Dica")
      wait(0)
      expect(term).toHaveAttribute("title", "")
    })

    it("puts the title back when it unmounts mid-hover", () => {
      const { unmount } = setup(<span title="Dica">Termo</span>)
      const term = screen.getByText("Termo")
      hover(term)
      expect(term).toHaveAttribute("title", "")
      unmount()
      expect(term).toHaveAttribute("title", "Dica")
    })

    it("leaves no timer behind when it unmounts with the tooltip open", () => {
      const { unmount } = setup(<span title="Dica">Termo</span>)
      hover(screen.getByText("Termo"))
      wait(200)
      expect(tooltip()).toHaveTextContent("Dica")
      wait(0) // Radix's own timer, from when the content mounted.
      expect(vi.getTimerCount()).toBe(0)
      unmount()
      // A timer left here would set state after the test's window is gone.
      expect(vi.getTimerCount()).toBe(0)
    })

    it("warns about a second instance and still shows one tooltip", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      render(
        <>
          <TitleTooltips />
          <TitleTooltips />
          <span title="Dica">Termo</span>
        </>,
      )
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("[TitleTooltips]"))
      hover(screen.getByText("Termo"))
      wait(200)
      expect(document.querySelectorAll('[data-slot="tooltip-content"]')).toHaveLength(1)
      warn.mockRestore()
    })

    it("hands over to the instance left when the first one unmounts", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
      function App({ first }: { first: boolean }) {
        return (
          <>
            {first ? <TitleTooltips key="a" /> : null}
            <TitleTooltips key="b" />
            <span title="Dica">Termo</span>
          </>
        )
      }
      const { rerender } = render(<App first />)
      rerender(<App first={false} />)
      const term = screen.getByText("Termo")
      hover(term)
      expect(term).toHaveAttribute("title", "")
      wait(200)
      expect(document.querySelectorAll('[data-slot="tooltip-content"]')).toHaveLength(1)
      warn.mockRestore()
    })
  })
})
