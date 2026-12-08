/**
 * Drops `className`, `style` and `asChild` at runtime so a consumer (via JS,
 * spread or `as any`) cannot smuggle custom styles or slot overrides into a
 * component that forbids them.
 */
export function omitStyleProps<T extends object>(
  props: T,
): Omit<T, "className" | "style" | "asChild"> {
  if (!("className" in props) && !("style" in props) && !("asChild" in props)) {
    return props as Omit<T, "className" | "style" | "asChild">
  }
  const {
    className: _c,
    style: _s,
    asChild: _a,
    ...rest
  } = props as T & {
    className?: unknown
    style?: unknown
    asChild?: unknown
  }
  return rest as Omit<T, "className" | "style" | "asChild">
}
