import { describe, expect, it } from "vitest"

import { startsNegative } from "./minus-sign"

describe("startsNegative", () => {
  it("o sinal antes do primeiro dígito, com ou sem espaço, torna negativo", () => {
    expect(startsNegative("-50")).toBe(true)
    expect(startsNegative("  −50")).toBe(true)
    expect(startsNegative("0-50")).toBe(true)
  })

  it("sinal depois de um número, ou com outra coisa antes, não é o sinal", () => {
    expect(startsNegative("50-")).toBe(false)
    expect(startsNegative("+-50")).toBe(false)
    expect(startsNegative("50")).toBe(false)
  })
})
