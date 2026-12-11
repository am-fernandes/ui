import type { Theme } from "../use-theme"

/**
 * Whether each theme store has been installed (`installTheme`), for the
 * library's own warnings. Kept apart from `Theme`, which is public.
 */
export const themeInstalls = new WeakMap<Theme, () => boolean>()

export function isThemeInstalled(theme: Theme): boolean {
  return themeInstalls.get(theme)?.() ?? true
}
