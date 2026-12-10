/**
 * Drops `className`, `style` and the other styling escape hatches at runtime,
 * so a consumer (via JS, spread or `as any`) cannot smuggle custom styles or
 * slot overrides into a component that forbids them.
 *
 * Also the DOM attributes that hand the element over to the app
 * (`dangerouslySetInnerHTML`, `contentEditable`, `popover`, `part`): the
 * types already leave them out (`ClosedDomProps`), this covers `as any`.
 *
 * `internalClassName` is included because some internal compositions reuse
 * `ButtonWithClass`; the public `Button` must not expose it as a prop.
 */
const FORBIDDEN_STYLE_PROPS = [
  "className",
  "style",
  "asChild",
  "internalClassName",
  "wrapperClassName",
  "fieldClassName",
  "contentClassName",
  "searchClassName",
  "clearFiltersClassName",
  "downloadTriggerClassName",
  "dropzoneClassName",
  "toastOptions",
  // Not style, but the same escape: markup or editing the component does not
  // control, or a hook for the app's CSS (`part`, `exportparts`, `is`).
  "dangerouslySetInnerHTML",
  "contentEditable",
  "suppressContentEditableWarning",
  "popover",
  "part",
  "exportparts",
  "is",
] as const

export function omitStyleProps<T extends object>(
  props: T,
): Omit<T, "className" | "style" | "asChild" | "internalClassName"> {
  const values = props as Record<string, unknown>
  if (!FORBIDDEN_STYLE_PROPS.some((key) => key in values)) {
    return props as Omit<T, "className" | "style" | "asChild" | "internalClassName">
  }
  const rest: Record<string, unknown> = { ...values }
  for (const key of FORBIDDEN_STYLE_PROPS) delete rest[key]
  return rest as Omit<T, "className" | "style" | "asChild" | "internalClassName">
}
