import { describe, expect, it } from "vitest"

import type {
  AlertProps,
  BadgeProps,
  ButtonProps,
  SheetProps,
  ToggleProps,
  TypographyProps,
} from "../index"

/**
 * Contract of the closed scales: a prop that picks from a scale takes one of
 * its names, or nothing. `VariantProps` of class-variance-authority also lets
 * `null` through, and `<Sheet side={null}>` or `<Alert variant={null}>`
 * compiled and then drew a panel with no side, an alert with no icon. The
 * check is the type: `tsc` fails here when a scale accepts `null` again.
 */
type AcceptsNull<T> = null extends T ? true : false

const accepted: {
  [K in
    | "Button variant"
    | "Badge variant"
    | "Alert variant"
    | "Toggle variant"
    | "Typography variant"
    | "Sheet side"]: false
} = {
  "Button variant": false as AcceptsNull<ButtonProps["variant"]>,
  "Badge variant": false as AcceptsNull<BadgeProps["variant"]>,
  "Alert variant": false as AcceptsNull<AlertProps["variant"]>,
  "Toggle variant": false as AcceptsNull<ToggleProps["variant"]>,
  "Typography variant": false as AcceptsNull<TypographyProps["variant"]>,
  "Sheet side": false as AcceptsNull<SheetProps["side"]>,
}

describe("closed scales", () => {
  it("take a name of the scale or nothing, never null", () => {
    expect(Object.values(accepted).every((value) => value === false)).toBe(true)
  })
})
