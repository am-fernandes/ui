/**
 * The words the library uses for the same idea across components, so an app
 * learns them once.
 */

/**
 * Heading tag of a component's title, to fit the page outline. Semantic only:
 * the visual size stays the same.
 */
export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6

/** How tight a block is: `"compact"` for dense screens, cards and narrow columns. */
export type Density = "default" | "compact"
