"use client"

import * as React from "react"

import type { ButtonGroupAlign } from "../button-group"

/**
 * Where a `ButtonGroup` with no `align` puts its buttons. A modal footer
 * hands down `end`, so the actions go right without a class that would also
 * override an `align` the app chose. Only the group placed there takes it:
 * a group nested in it starts over from `start`.
 */
export const ButtonGroupAlignContext = React.createContext<ButtonGroupAlign>("start")
