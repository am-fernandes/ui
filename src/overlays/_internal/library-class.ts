/** Classes the library paints on a component it composes. Not a public prop. */
export const libraryClass: unique symbol = Symbol("libraryClass")

export function readLibraryClass(props: object): string | undefined {
  return (props as { [libraryClass]?: string })[libraryClass]
}
