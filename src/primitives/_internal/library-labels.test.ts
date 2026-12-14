import { createElement } from "react"
import { describe, expect, it } from "vitest"

import { mergeLabels } from "./library-labels"

const defaults = {
  title: "Título",
  close: "Fechar",
  paging: { previous: "Anterior", next: "Próximo" },
}

describe("mergeLabels", () => {
  it("keeps the defaults when no other layer names a text", () => {
    expect(mergeLabels(defaults, undefined, undefined)).toEqual(defaults)
  })

  it("lets each later layer override the one before it", () => {
    expect(mergeLabels(defaults, { close: "Cerrar" }, { title: "Título do app" })).toEqual({
      ...defaults,
      close: "Cerrar",
      title: "Título do app",
    })
  })

  it("does not erase a default with an undefined value", () => {
    expect(mergeLabels(defaults, { close: undefined })).toEqual(defaults)
  })

  it("merges nested objects text by text instead of replacing them", () => {
    expect(mergeLabels(defaults, { paging: { next: "Seguinte" } }).paging).toEqual({
      previous: "Anterior",
      next: "Seguinte",
    })
  })

  it("replaces a React element or an array instead of merging it", () => {
    const app = createElement("i", null, "app")
    expect(mergeLabels({ node: createElement("b") }, { node: app }).node).toBe(app)
    expect(mergeLabels({ list: ["a", "b"] }, { list: ["c"] }).list).toEqual(["c"])
  })

  it("leaves the defaults it was given untouched", () => {
    mergeLabels(defaults, { close: "Cerrar", paging: { next: "Seguinte" } })
    expect(defaults.close).toBe("Fechar")
    expect(defaults.paging.next).toBe("Próximo")
  })
})
