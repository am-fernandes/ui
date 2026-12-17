/**
 * Dev-only check behind `UIProvider`: the library's tokens are its look. An
 * app that redefines one (`:root { --primary }`, `.dark { --background }`,
 * `body { --radius }`) changes every component from outside and breaks the
 * dark theme and the checked contrast, without a word.
 *
 * tokens.css declares each token also on `[data-amf-token-probe]` (and
 * `.dark [data-amf-token-probe]`), a selector no app rule reaches. A probe
 * appended to <html> and another to <body> hold the library's values for that
 * place; a different value on the element itself is an override.
 */
export const TOKEN_PROBE_ATTRIBUTE = "data-amf-token-probe"

type Rules = { length: number; [index: number]: CSSRule }

/** Names of the custom properties the library declares on the probe. */
function libraryTokens(doc: Document): string[] {
  const names = new Set<string>()
  const visit = (rules: Rules) => {
    for (let i = 0; i < rules.length; i++) {
      const rule = rules[i] as CSSRule & {
        selectorText?: string
        style?: CSSStyleDeclaration
        cssRules?: Rules
        styleSheet?: CSSStyleSheet | null
      }
      if (rule.selectorText?.includes(`[${TOKEN_PROBE_ATTRIBUTE}]`) && rule.style) {
        for (let j = 0; j < rule.style.length; j++) {
          const name = rule.style[j] ?? ""
          if (name.startsWith("--")) names.add(name)
        }
      }
      if (rule.cssRules) visit(rule.cssRules)
      if (rule.styleSheet) readSheet(rule.styleSheet)
    }
  }
  const readSheet = (sheet: CSSStyleSheet) => {
    let rules: Rules
    try {
      rules = sheet.cssRules
    } catch {
      // A sheet from another origin cannot be read; the library's never is.
      return
    }
    visit(rules)
  }
  for (const sheet of Array.from(doc.styleSheets)) readSheet(sheet)
  return [...names]
}

/** Tokens of the library whose value on <html> or <body> is not the library's. */
export function overriddenTokens(doc: Document = document): string[] {
  const view = doc.defaultView
  if (!view || !doc.body) return []
  const names = libraryTokens(doc)
  if (names.length === 0) return []

  const probeIn = (parent: Element) => {
    const probe = doc.createElement("div")
    probe.setAttribute(TOKEN_PROBE_ATTRIBUTE, "")
    probe.setAttribute("aria-hidden", "true")
    probe.hidden = true
    parent.append(probe)
    return probe
  }
  const pairs = [doc.documentElement, doc.body].map((element) => ({
    element,
    probe: probeIn(element),
  }))
  try {
    const found = new Set<string>()
    for (const { element, probe } of pairs) {
      const actual = view.getComputedStyle(element)
      const expected = view.getComputedStyle(probe)
      for (const name of names) {
        const value = actual.getPropertyValue(name).trim()
        if (value !== "" && value !== expected.getPropertyValue(name).trim()) found.add(name)
      }
    }
    return [...found]
  } finally {
    for (const { probe } of pairs) probe.remove()
  }
}

const warned = new Set<string>()

/** Warns once for each token found redefined. */
export function warnOverriddenTokens(doc: Document = document): void {
  const fresh = overriddenTokens(doc).filter((name) => !warned.has(name))
  if (fresh.length === 0) return
  for (const name of fresh) warned.add(name)
  const shown = fresh.length > 8 ? `${fresh.slice(0, 8).join(", ")}, …` : fresh.join(", ")
  console.warn(
    `[UIProvider] The app redefines tokens of the library (${shown}). The look is the library's: an override changes every component from outside and breaks the dark theme and the checked contrast. Remove it (lint/amf-ui-css.grit points to the line); a missing color or size is a change to the library.`,
  )
}

/** Test seam: forget what was already reported. */
export function resetTokenGuard(): void {
  warned.clear()
}
