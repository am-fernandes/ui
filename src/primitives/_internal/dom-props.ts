import type * as React from "react"

/**
 * The DOM attributes every component of the library passes on: who the
 * element is (`id`, `role`, `aria-*`), how it behaves (events, focus, a
 * keyboard shortcut, drag and drop) and what it says (`title`, `lang`,
 * `dir`, `translate`). Never how it looks or what the browser draws: no
 * `className`, `style`, `hidden`, `contentEditable`, `popover`, `part`,
 * `color`, `slot` or `dangerouslySetInnerHTML`.
 *
 * `data-*` attributes are not typed by React and pass through as before.
 */
export type GlobalDomProp =
  | "id"
  | "title"
  | "lang"
  | "dir"
  | "translate"
  | "tabIndex"
  | "role"
  | "autoFocus"
  | "accessKey"
  | "draggable"
  | keyof React.AriaAttributes
  | Exclude<keyof React.DOMAttributes<Element>, "children" | "dangerouslySetInnerHTML">

/**
 * What a text field adds: its name and value in the form, how it is filled
 * (autocomplete, keyboard, spelling) and its constraints. Not what changes
 * the browser's own UI (`type`, `list`, `accept`, `capture`, `multiple`,
 * `min`/`max`/`step` of a native picker): the field decides those.
 */
export type FieldDomProp =
  | "name"
  | "value"
  | "defaultValue"
  | "placeholder"
  | "autoComplete"
  | "inputMode"
  | "enterKeyHint"
  | "spellCheck"
  | "autoCapitalize"
  | "autoCorrect"
  | "maxLength"
  | "minLength"
  | "pattern"
  | "readOnly"
  | "required"
  | "disabled"
  | "form"

/** What a button adds in a form: what it sends, and where. */
export type ButtonDomProp =
  | "type"
  | "name"
  | "value"
  | "disabled"
  | "form"
  | "formAction"
  | "formEncType"
  | "formMethod"
  | "formNoValidate"
  | "formTarget"

/**
 * Closes a props type to the DOM attributes the library allows: every
 * attribute of `Attributes` (React's list for the element the component
 * draws) is removed, except `GlobalDomProp`, `children` and the `Extra` ones
 * the component names (`FieldDomProp`, `ButtonDomProp`, a few by name).
 *
 * An allow-list: an attribute React adds later stays out until a component
 * names it. `Attributes` defaults to `Props` itself, for a props type that is
 * React's own list; for a Radix part, pass the element's list
 * (`React.HTMLAttributes<HTMLDivElement>`), so Radix's own props that share a
 * DOM name (`type`, `orientation`, `loop`) stay.
 */
export type ClosedDomProps<Props, Extra extends PropertyKey = never, Attributes = Props> = Omit<
  Props,
  Exclude<keyof Attributes, GlobalDomProp | "children" | "key" | "ref" | Extra>
>
