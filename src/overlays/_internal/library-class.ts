/** Classes the library paints on a component it composes. Not a public prop. */
export const libraryClass: unique symbol = Symbol("libraryClass")

/** Props that carry the library's own classes, under the symbol only it holds. */
export type LibraryClassProps = { readonly [libraryClass]?: string }

export function readLibraryClass(props: object): string | undefined {
  return (props as { [libraryClass]?: string })[libraryClass]
}
