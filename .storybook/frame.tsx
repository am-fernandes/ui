import type { Decorator } from "@storybook/react-vite"
import type * as React from "react"

/**
 * The room a story is shown in: a width, a height, some padding. It stands in
 * for the place an app puts a component (a `Grid` column, a `Sheet`, a
 * `FormLayout`), which an app never sets by hand. Story scaffolding only: it
 * lives here, out of the stories, so the code the docs print ("Show code")
 * is the code an app writes, without a class or a style.
 */
export type FrameSize = Pick<
  React.CSSProperties,
  "width" | "maxWidth" | "minWidth" | "height" | "maxHeight" | "minHeight" | "padding"
>

/** A decorator, for a whole story or file: it never shows in "Show code". */
export function frame(size: FrameSize): Decorator {
  return (Story) => (
    <div data-story-frame="" style={size}>
      <Story />
    </div>
  )
}

/** The same room inside a story that compares sizes side by side. */
export function StoryFrame({ children, ...size }: FrameSize & { children: React.ReactNode }) {
  return (
    <div data-story-frame="" style={size}>
      {children}
    </div>
  )
}
