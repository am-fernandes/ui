/**
 * The one list of styling escape hatches, read by the runtime
 * (`omitStyleProps`) and by the type contract
 * (`contracts/no-escape-hatch.test.ts`): no public prop may have one of
 * these names, and whatever reaches a component under them (via JS, a
 * spread or `as any`) is dropped.
 *
 * Also the DOM attributes that hand the element over to the app
 * (`dangerouslySetInnerHTML`, `contentEditable`, `popover`, `part`): the
 * types already leave them out (`ClosedDomProps`), this covers `as any`.
 *
 * `internalClassName` is included because some internal compositions reuse
 * `ButtonWithClass`; the public `Button` must not expose it as a prop.
 */
export const FORBIDDEN_STYLE_PROPS = [
  "className",
  "classNames",
  "style",
  "styles",
  "asChild",
  "unstyled",
  "toastOptions",
  "modifiersClassNames",
  "modifiersStyles",
  "internalClassName",
  "dangerouslySetInnerHTML",
  "contentEditable",
  "suppressContentEditableWarning",
  "popover",
  "part",
  "exportparts",
  "is",
] as const

/**
 * Any other prop named like a style slot: `wrapperClassName`,
 * `actionButtonStyle`, `contentStyles`. Matched by name, so a new slot
 * cannot slip in under a name nobody listed.
 */
export const FORBIDDEN_STYLE_PROP_PATTERN = /^[a-z][A-Za-z]*(ClassName|ClassNames|Style|Styles)$/

export function isForbiddenStyleProp(name: string): boolean {
  return (
    (FORBIDDEN_STYLE_PROPS as readonly string[]).includes(name) ||
    FORBIDDEN_STYLE_PROP_PATTERN.test(name)
  )
}

type StrippedProps<T> = Omit<T, (typeof FORBIDDEN_STYLE_PROPS)[number]>

export function omitStyleProps<T extends object>(props: T): StrippedProps<T> {
  const keys = Object.keys(props)
  if (!keys.some(isForbiddenStyleProp)) return props as StrippedProps<T>
  const rest: Record<string, unknown> = {}
  for (const key of keys) {
    if (!isForbiddenStyleProp(key)) rest[key] = (props as Record<string, unknown>)[key]
  }
  return rest as StrippedProps<T>
}
