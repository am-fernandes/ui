/**
 * Rounding of a decimal value as it is written. `Math.round(n * 100)` gets
 * a half cent wrong whenever the float sits just under it: 1.005 is stored as
 * 1.00499999999999989…, so `1.005 * 100` is 100.49999999999999 and rounds to
 * 100. The shortest text of a number ("1.005", which ECMAScript guarantees
 * for `String(n)`) is what the person typed or what the app meant, so the
 * shift by `places` happens on that text, through the exponent, and the
 * half is exact.
 *
 * A half goes away from zero ("2,5" is 3 and "-2,5" is -3, as
 * `Intl.NumberFormat` and a spreadsheet's ROUND do), and the result is never
 * -0. A value that is not finite comes back as it is.
 */

/** `text` × 10^shift, read from the decimal text. `"1.005"`, 2 → 100.5. */
function shift(text: string, by: number): number {
  const [digits, exponent = "0"] = text.split("e")
  return Number(`${digits}e${Number(exponent) + by}`)
}

/**
 * `n` in integer units of `10^-places`: 1.005 with two places is 101 cents,
 * -0.005 is -1, 33.333 is 3333.
 */
export function toDecimalUnits(n: number, places: number): number {
  if (!Number.isFinite(n)) return n
  const units = Math.round(shift(String(Math.abs(n)), places))
  return n < 0 ? -units || 0 : units
}

/** `n` with `places` decimals: 1.005 with two is 1.01, 0.145 is 0.15. */
export function roundDecimal(n: number, places: number): number {
  if (!Number.isFinite(n)) return n
  const units = Math.round(shift(String(Math.abs(n)), places))
  const rounded = shift(String(units), -places)
  return n < 0 ? -rounded || 0 : rounded
}
