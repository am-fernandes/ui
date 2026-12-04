export function themeInitScript(storageKey: string): string {
  const key = JSON.stringify(storageKey).replace(/</g, "\\u003c")
  return `(function(){var d=window.matchMedia("(prefers-color-scheme: dark)").matches;try{var p=window.localStorage.getItem(${key});if(p==="light"||p==="dark")d=p==="dark"}catch(e){}document.documentElement.classList.toggle("dark",d)})()`
}
