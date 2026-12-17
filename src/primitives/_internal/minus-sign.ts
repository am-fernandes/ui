export function startsNegative(text: string): boolean {
  return /^\s*0*[-−]/.test(text)
}
