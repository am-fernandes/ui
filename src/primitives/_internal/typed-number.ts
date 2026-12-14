import { startsNegative } from "./minus-sign"

/**
 * What a field keeps of a typed text: digits, one comma (only when
 * decimals are allowed, with at most `decimals` digits after it) and a
 * leading minus (only when negatives are allowed). A lone dot is the decimal
 * separator of a numeric keypad, so it becomes the comma.
 */
export function sanitizeTypedNumber(raw: string, decimals: number, allowNegative: boolean): string {
  const negative = allowNegative && startsNegative(raw)
  let text = raw
  if (decimals > 0 && !text.includes(",") && (text.match(/\./g) ?? []).length === 1) {
    text = text.replace(".", ",")
  }
  text = text.replace(/[^\d,]/g, "")
  const comma = text.indexOf(",")
  if (comma !== -1) {
    const fractionDigits = decimals > 0 ? decimals : 2
    text = `${text.slice(0, comma + 1)}${text
      .slice(comma + 1)
      .replace(/,/g, "")
      .slice(0, fractionDigits)}`
  }
  return `${negative ? "-" : ""}${text}`
}

/** The number in a field's text, or `null` when it has no digit. */
export function parseTypedNumber(text: string): number | null {
  if (!/\d/.test(text)) return null
  const value = Number(text.replace(",", "."))
  return Number.isFinite(value) ? value : null
}

/**
 * A text typed in a number field, as the field keeps it, the same in
 * `NumberInput` and `PercentageInput`. `dotDecimal` says the comma on screen
 * came from a lone dot. With one or two decimals, a third digit after it
 * means the dot was a thousands separator: "1.250" is 1250, as a Brazilian
 * writes it, not 1,25.
 */
export function readTypedNumber(
  raw: string,
  decimals: number,
  allowNegative: boolean,
  dotDecimal: boolean,
): { text: string; dotDecimal: boolean } {
  const unsigned = raw.replace(/^\s*[-−]/, "")
  if (decimals > 0 && decimals < 3 && dotDecimal && /^[1-9]\d*,\d{3}$/.test(unsigned)) {
    const sign = allowNegative && raw !== unsigned ? "-" : ""
    return { text: `${sign}${unsigned.replace(",", "")}`, dotDecimal: false }
  }
  const text = sanitizeTypedNumber(raw, decimals, allowNegative)
  if (decimals > 0 && !raw.includes(",") && (raw.match(/\./g) ?? []).length === 1) {
    return { text, dotDecimal: true }
  }
  if (!text.includes(",") && !raw.includes(".")) return { text, dotDecimal: false }
  return { text, dotDecimal }
}
