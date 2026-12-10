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

/**
 * Space between blocks, on a closed scale: `xs` 4px, `sm` 8px, `md` 16px,
 * `lg` 24px, `xl` 32px.
 */
export type Space = "xs" | "sm" | "md" | "lg" | "xl"

/**
 * Most height of a box that scrolls inside (a table, a list, the hours of a
 * calendar), on a closed scale: `xs` 192px (a short list in a popover or a
 * card), `sm` 320px, `md` 576px, `lg` 768px.
 */
export type ScrollHeight = "xs" | "sm" | "md" | "lg"

/**
 * Proportion of a picture or a video, width to height, on a closed set:
 * `"1:1"` (avatar, logo), `"4:3"` and `"3:2"` (photo), `"16:9"` (video,
 * banner), `"3:4"` and `"9:16"` (portrait, phone video).
 */
export type AspectRatio = "1:1" | "4:3" | "3:2" | "16:9" | "3:4" | "9:16"

/** The CSS `aspect-ratio` of each step of `AspectRatio`. */
export const aspectRatioValue: Record<AspectRatio, string> = {
  "1:1": "1 / 1",
  "4:3": "4 / 3",
  "3:2": "3 / 2",
  "16:9": "16 / 9",
  "3:4": "3 / 4",
  "9:16": "9 / 16",
}
