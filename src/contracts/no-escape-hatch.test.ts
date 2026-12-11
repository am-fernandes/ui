import path from "node:path"
import ts from "typescript"
import { describe, expect, it } from "vitest"

import { createProgram } from "../../scripts/lib/skill-api"
import {
  FORBIDDEN_STYLE_PROPS,
  isForbiddenStyleProp,
  omitStyleProps,
} from "../primitives/_internal/strip-style-props"

/**
 * Contract of extreme opinionation: no public component, column helper or
 * toast option accepts a styling escape hatch, and no CVA variant factory or
 * raw `tableStyles` helper leaks out of the public barrel (`src/index.ts`).
 *
 * The forbidden names are the runtime's own list (`FORBIDDEN_STYLE_PROPS`
 * plus any `*ClassName`/`*Style`/`*Styles`), so what the types refuse and what
 * the runtime drops cannot drift apart. A prop typed `CSSProperties` is a
 * violation whatever its name.
 */
const FORBIDDEN_PROP = { test: isForbiddenStyleProp }

/** A style object in a prop's type, under any name (`contentCss`, `look`). */
function takesCssProperties(prop: ts.Symbol, at: ts.Node): boolean {
  return /\bCSSProperties\b/.test(checker.typeToString(checker.getTypeOfSymbolAtLocation(prop, at)))
}

const FORBIDDEN_EXPORT = /^(.*Variants|tableStyles|TableStyles)$/

/**
 * The DOM attributes a public component may inherit from React's lists (see
 * `primitives/_internal/dom-props.ts`). Anything else React declares
 * (`hidden`, `contentEditable`, `popover`, `part`, `color`, RDFa, microdata,
 * SVG presentation, a native picker's `type`/`accept`/`min`…) is a violation.
 */
const ALLOWED_DOM_PROP = /^(aria-.+|on[A-Z].*)$/
const ALLOWED_DOM_PROPS = new Set([
  "key",
  "ref",
  "children",
  // GlobalDomProp
  "id",
  "title",
  "lang",
  "dir",
  "translate",
  "tabIndex",
  "role",
  "autoFocus",
  "accessKey",
  "draggable",
  // FieldDomProp
  "name",
  "value",
  "defaultValue",
  "placeholder",
  "autoComplete",
  "inputMode",
  "enterKeyHint",
  "spellCheck",
  "autoCapitalize",
  "autoCorrect",
  "maxLength",
  "minLength",
  "pattern",
  "readOnly",
  "required",
  "disabled",
  "form",
  // ButtonDomProp
  "formAction",
  "formEncType",
  "formMethod",
  "formNoValidate",
  "formTarget",
])

/** What one component may inherit beyond the list above: its element's own job. */
const ALLOWED_DOM_PROPS_BY_COMPONENT: Record<string, readonly string[]> = {
  Button: ["type"],
  IconButton: ["type"],
  Textarea: ["rows"],
  Image: ["alt", "width", "height", "crossOrigin", "referrerPolicy", "fetchPriority"],
  Video: ["controls", "autoPlay", "muted", "loop", "playsInline"],
}

const root = path.join(__dirname, "..", "..")
const program = createProgram(root)
const checker = program.getTypeChecker()
const indexFile = program.getSourceFile(path.join(root, "src/index.ts"))!
const indexSymbol = checker.getSymbolAtLocation(indexFile)!
const exportedSymbols = checker.getExportsOfModule(indexSymbol)

function unwrap(symbol: ts.Symbol) {
  return symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol
}

function collectProps(type: ts.Type): ts.Symbol[] {
  const members = type.isUnion() ? type.types : [type]
  const seen = new Map<string, ts.Symbol>()
  for (const member of members) {
    for (const prop of checker.getPropertiesOfType(member)) {
      if (!seen.has(prop.getName())) seen.set(prop.getName(), prop)
    }
  }
  return [...seen.values()]
}

describe("no styling escape hatches in public API", () => {
  it("exports no *Variants factories or tableStyles from src/index.ts", () => {
    const leaks = exportedSymbols
      .map((s) => s.getName())
      .filter((name) => FORBIDDEN_EXPORT.test(name))
    expect(leaks).toEqual([])
  })

  it("exposes no className, *ClassName, style, styles, asChild or toastOptions on any public component", () => {
    const violations: string[] = []
    let componentCount = 0

    for (const exported of exportedSymbols) {
      const name = exported.getName()
      if (!/^[A-Z]/.test(name)) continue
      const target = unwrap(exported)
      const decl = target.getDeclarations()?.[0]
      if (!decl || ts.isInterfaceDeclaration(decl) || ts.isTypeAliasDeclaration(decl)) continue
      const type = checker.getTypeOfSymbolAtLocation(target, decl)
      const sig = type.getCallSignatures()[0]
      if (!sig) continue

      componentCount++
      const param = sig.getParameters()[0]
      if (!param) continue
      const propsType = checker.getTypeOfSymbolAtLocation(param, decl)
      for (const prop of collectProps(propsType)) {
        const propName = prop.getName()
        if (FORBIDDEN_PROP.test(propName) || takesCssProperties(prop, decl)) {
          violations.push(`${name}.${propName}`)
        }
        // Check nested `contentProps` (overlay content panels) as well.
        if (propName === "contentProps") {
          const nestedType = checker.getTypeOfSymbolAtLocation(prop, decl)
          for (const nestedProp of collectProps(nestedType)) {
            if (FORBIDDEN_PROP.test(nestedProp.getName())) {
              violations.push(`${name}.contentProps.${nestedProp.getName()}`)
            }
          }
        }
      }
    }

    expect(componentCount).toBeGreaterThan(50)
    expect(violations).toEqual([])
  }, 30_000)

  it("exposes no styling escape hatches on column helpers or toast options", () => {
    const checkedTypes = [
      "DateColumnOptions",
      "FormattedColumnOptions",
      "ToastOptions",
      "ToastAction",
      "ToasterProps",
      "UIProviderProps",
    ]
    const violations: string[] = []

    for (const typeName of checkedTypes) {
      const exported = exportedSymbols.find((s) => s.getName() === typeName)
      expect(exported, `expected ${typeName} to be exported`).toBeDefined()
      const target = unwrap(exported!)
      const decl = target.getDeclarations()?.[0]!
      const type = checker.getDeclaredTypeOfSymbol(target)
      for (const prop of collectProps(type)) {
        if (FORBIDDEN_PROP.test(prop.getName()) || takesCssProperties(prop, decl)) {
          violations.push(`${typeName}.${prop.getName()}`)
        }
      }
      expect(decl).toBeDefined()
    }

    expect(violations).toEqual([])
  }, 30_000)

  it("inherits only allowed DOM attributes (an allow-list, not a deny-list)", () => {
    const violations: string[] = []
    for (const exported of exportedSymbols) {
      const name = exported.getName()
      if (!/^[A-Z]/.test(name)) continue
      const target = unwrap(exported)
      const decl = target.getDeclarations()?.[0]
      if (!decl || ts.isInterfaceDeclaration(decl) || ts.isTypeAliasDeclaration(decl)) continue
      const sig = checker.getTypeOfSymbolAtLocation(target, decl).getCallSignatures()[0]
      const param = sig?.getParameters()[0]
      if (!param) continue
      const propsType = checker.getTypeOfSymbolAtLocation(param, decl)
      for (const prop of collectProps(propsType)) {
        const propName = prop.getName()
        const origin = prop.getDeclarations()?.[0]?.getSourceFile().fileName ?? ""
        // Only what comes from React's own attribute lists: a prop the
        // library declares itself is part of its designed API.
        if (!origin.includes("@types/react")) continue
        if (ALLOWED_DOM_PROP.test(propName) || ALLOWED_DOM_PROPS.has(propName)) continue
        if (ALLOWED_DOM_PROPS_BY_COMPONENT[name]?.includes(propName)) continue
        violations.push(`${name}.${propName}`)
      }
    }
    expect(violations).toEqual([])
  }, 30_000)

  it("the runtime drops every forbidden name, listed or matched by pattern", () => {
    const smuggled: Record<string, unknown> = { id: "fica", onClick: () => {} }
    for (const name of FORBIDDEN_STYLE_PROPS) smuggled[name] = "x"
    for (const name of [
      "wrapperClassName",
      "actionButtonStyle",
      "contentStyles",
      "rowClassNames",
    ]) {
      smuggled[name] = "x"
    }
    expect(Object.keys(omitStyleProps(smuggled)).sort()).toEqual(["id", "onClick"])
  })

  it("the pattern leaves ordinary props alone", () => {
    for (const name of [
      "variant",
      "tone",
      "labelPosition",
      "onValueChange",
      "width",
      "styleguide",
    ]) {
      expect(isForbiddenStyleProp(name)).toBe(false)
    }
  })
})
