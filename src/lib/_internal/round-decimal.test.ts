import { describe, expect, it } from "vitest"

import { roundDecimal, toDecimalUnits } from "./round-decimal"

describe("roundDecimal", () => {
  it("rounds a half away from zero, the same for negatives", () => {
    expect(roundDecimal(2.5, 0)).toBe(3)
    expect(roundDecimal(-2.5, 0)).toBe(-3)
    expect(roundDecimal(-1.25, 1)).toBe(-1.3)
    expect(roundDecimal(-2.4, 0)).toBe(-2)
  })

  it("rounds the half cent of the written value, not of its float", () => {
    // 1.005 is stored as 1.00499999999999989…: Math.round(1.005 * 100) is 100.
    expect(roundDecimal(1.005, 2)).toBe(1.01)
    expect(roundDecimal(0.145, 2)).toBe(0.15)
    expect(roundDecimal(1.255, 2)).toBe(1.26)
    expect(roundDecimal(10.075, 2)).toBe(10.08)
    expect(roundDecimal(-1.005, 2)).toBe(-1.01)
    expect(roundDecimal(1.0049999, 2)).toBe(1)
  })

  it("rounds every half cent between 0 and 100 up, like the written decimal", () => {
    const wrong: string[] = []
    for (let thousandths = 5; thousandths < 100_000; thousandths += 10) {
      const n = Number((thousandths / 1000).toFixed(3))
      const expected = (thousandths + 5) / 10 / 100
      if (roundDecimal(n, 2) !== expected) wrong.push(`${n} → ${roundDecimal(n, 2)}`)
      if (roundDecimal(-n, 2) !== -expected) wrong.push(`${-n} → ${roundDecimal(-n, 2)}`)
    }
    expect(wrong).toEqual([])
  })

  it("keeps float drift and numbers written with an exponent", () => {
    expect(roundDecimal(0.1 + 0.2, 2)).toBe(0.3)
    expect(roundDecimal(1e21, 2)).toBe(1e21)
    expect(roundDecimal(1.5e-7, 2)).toBe(0)
    expect(roundDecimal(123_456_789.125, 2)).toBe(123_456_789.13)
  })

  it("never gives -0", () => {
    expect(Object.is(roundDecimal(-0, 0), 0)).toBe(true)
    expect(Object.is(roundDecimal(-0.4, 0), 0)).toBe(true)
    expect(Object.is(roundDecimal(-0.04, 1), 0)).toBe(true)
    expect(Object.is(roundDecimal(-0.004, 2), 0)).toBe(true)
  })

  it("returns what is not finite as it is", () => {
    expect(roundDecimal(Number.NaN, 2)).toBeNaN()
    expect(roundDecimal(Number.POSITIVE_INFINITY, 2)).toBe(Number.POSITIVE_INFINITY)
  })
})

describe("toDecimalUnits", () => {
  it("gives integer units of the written value", () => {
    expect(toDecimalUnits(1234.56, 2)).toBe(123456)
    expect(toDecimalUnits(1.005, 2)).toBe(101)
    expect(toDecimalUnits(10.075, 2)).toBe(1008)
    expect(toDecimalUnits(33.333, 2)).toBe(3333)
    expect(toDecimalUnits(12.5, 0)).toBe(13)
  })

  it("rounds a negative half away from zero and never gives -0", () => {
    expect(toDecimalUnits(-0.005, 2)).toBe(-1)
    expect(toDecimalUnits(-1.005, 2)).toBe(-101)
    expect(Object.is(toDecimalUnits(-0.004, 2), 0)).toBe(true)
  })
})
