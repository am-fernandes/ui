import { describe, expect, it } from "vitest"

import {
  parseTypedNumber,
  readTypedNumber,
  roundTypedNumber,
  sanitizeTypedNumber,
} from "./typed-number"

/** Types `keys` one by one, as the field sees them. */
function typeInto(keys: string, decimals: number, allowNegative = false) {
  let state = { text: "", dotDecimal: false }
  for (const key of keys) {
    state = readTypedNumber(state.text + key, decimals, allowNegative, state.dotDecimal)
  }
  return state.text
}

describe("sanitizeTypedNumber", () => {
  it("keeps digits, one comma with the field's decimals, and a leading minus", () => {
    expect(sanitizeTypedNumber("R$ 12,345", 2, false)).toBe("12,34")
    expect(sanitizeTypedNumber("-12,5", 2, true)).toBe("-12,5")
    expect(sanitizeTypedNumber("-12,5", 2, false)).toBe("12,5")
    expect(sanitizeTypedNumber("12-5", 2, true)).toBe("125")
  })

  it("takes a lone dot as the comma only when the field has decimals", () => {
    expect(sanitizeTypedNumber("12.5", 2, false)).toBe("12,5")
    expect(sanitizeTypedNumber("12.5", 0, false)).toBe("125")
  })
})

describe("parseTypedNumber", () => {
  it("reads the comma as the decimal separator, and no digit as null", () => {
    expect(parseTypedNumber("-1250,5")).toBe(-1250.5)
    expect(parseTypedNumber("-")).toBeNull()
    expect(parseTypedNumber("")).toBeNull()
  })
})

describe("readTypedNumber", () => {
  it("a dot followed by three digits is a thousands separator", () => {
    expect(typeInto("1.250", 2)).toBe("1250")
    expect(typeInto("1.250,5", 2)).toBe("1250,5")
    expect(typeInto("1.250.000,75", 2)).toBe("1250000,75")
  })

  it("a dot with one or two digits after it stays the decimal comma", () => {
    expect(typeInto("1.25", 2)).toBe("1,25")
    expect(typeInto("-1.5", 2, true)).toBe("-1,5")
  })

  // With one decimal, the second digit after the dot used to be cut at once,
  // so the third never came: "1.250" ended as 1,2.
  it("with one decimal, a dot followed by three digits is also a thousands separator", () => {
    expect(typeInto("1.250", 1)).toBe("1250")
    expect(typeInto("12.500", 1)).toBe("12500")
    expect(typeInto("1.250,5", 1)).toBe("1250,5")
    expect(typeInto("-1.250", 1, true)).toBe("-1250")
    expect(typeInto("1.234.567", 1)).toBe("1234567")
  })

  it("with one decimal, a dot with one digit after it stays the decimal comma", () => {
    expect(typeInto("1.5", 1)).toBe("1,5")
    expect(typeInto("0.25", 1)).toBe("0,2")
    expect(typeInto("1,25", 1)).toBe("1,2")
  })

  it("with three decimals, the dot is always the decimal comma", () => {
    expect(typeInto("1.250", 3)).toBe("1,250")
  })

  it("a typed comma is never reread as thousands", () => {
    expect(typeInto("1,25", 2)).toBe("1,25")
    expect(typeInto("1,250", 2)).toBe("1,25")
  })
})

describe("roundTypedNumber", () => {
  it("rounds a half away from zero, the same for negatives", () => {
    expect(roundTypedNumber(2.5, 0)).toBe(3)
    expect(roundTypedNumber(-2.5, 0)).toBe(-3)
    expect(roundTypedNumber(-1.25, 1)).toBe(-1.3)
    expect(roundTypedNumber(-2.4, 0)).toBe(-2)
  })

  it("never gives -0", () => {
    expect(Object.is(roundTypedNumber(-0, 0), 0)).toBe(true)
    expect(Object.is(roundTypedNumber(-0.4, 0), 0)).toBe(true)
    expect(Object.is(roundTypedNumber(-0.04, 1), 0)).toBe(true)
  })
})
