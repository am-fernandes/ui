/**
 * Drops `className`, `style` and the other styling escape hatches at runtime,
 * so a consumer (via JS, spread or `as any`) cannot smuggle custom styles or
 * slot overrides into a component that forbids them.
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
