/** localStorage key of `defaultTheme`, the store `<AppShell>` toggles. */
export const DEFAULT_THEME_STORAGE_KEY = "amf-ui:theme"

export function themeInitScript(storageKey: string = DEFAULT_THEME_STORAGE_KEY): string {
  const key = JSON.stringify(storageKey).replace(/</g, "\\u003c")
  return `(function(){var d=window.matchMedia("(prefers-color-scheme: dark)").matches;try{var p=window.localStorage.getItem(${key});if(p==="light"||p==="dark")d=p==="dark"}catch(e){}document.documentElement.classList.toggle("dark",d)})()`
}
