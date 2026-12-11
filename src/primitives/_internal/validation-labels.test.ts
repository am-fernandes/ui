import { describe, expect, it } from "vitest"

import { defaultValidationLabels, validationMessageOf } from "./validation-labels"

/** An input whose validity says `flag`, as a browser would after an edit. */
function invalid(flag: keyof ValidityState, attrs: Record<string, string> = {}, value = "") {
  const input = document.createElement("input")
  for (const [name, v] of Object.entries(attrs)) input.setAttribute(name, v)
  input.value = value
  const validity = { valid: false, [flag]: true } as unknown as ValidityState
  Object.defineProperty(input, "validity", { value: validity })
  return input
}

describe("validationMessageOf", () => {
  it.each([
    ["tooShort", { minlength: "5" }, "abc", "Use pelo menos 5 caracteres (agora são 3)."],
    ["tooShort", { minlength: "5" }, "a", "Use pelo menos 5 caracteres (agora há 1)."],
    ["tooLong", { maxlength: "3" }, "abcd", "Use no máximo 3 caracteres."],
    ["rangeUnderflow", { min: "10" }, "2", "O valor mínimo é 10."],
    ["rangeOverflow", { max: "10" }, "20", "O valor máximo é 10."],
    ["stepMismatch", {}, "", "Use um dos valores permitidos."],
    ["badInput", {}, "", "Digite um valor válido."],
    ["patternMismatch", {}, "x", "Use o formato pedido."],
  ] as const)("%s → the library's words", (flag, attrs, value, message) => {
    expect(validationMessageOf(invalid(flag, attrs, value), defaultValidationLabels)).toBe(message)
  })

  it("a required choice, check or file asks for what to do", () => {
    const select = document.createElement("select")
    select.required = true
    expect(validationMessageOf(select, defaultValidationLabels)).toBe("Escolha uma opção.")
    const check = document.createElement("input")
    check.type = "checkbox"
    check.required = true
    expect(validationMessageOf(check, defaultValidationLabels)).toBe(
      "Marque esta opção para continuar.",
    )
    const proxy = document.createElement("input")
    proxy.required = true
    proxy.dataset.requiredKind = "choice"
    expect(validationMessageOf(proxy, defaultValidationLabels)).toBe("Escolha uma opção.")
    proxy.dataset.requiredKind = "check-group"
    expect(validationMessageOf(proxy, defaultValidationLabels)).toBe("Marque pelo menos uma opção.")
  })

  it("the app's own message (setCustomValidity) wins", () => {
    const input = document.createElement("input")
    input.required = true
    input.setCustomValidity("Use 6 dígitos.")
    expect(validationMessageOf(input, defaultValidationLabels)).toBe("Use 6 dígitos.")
  })
})
