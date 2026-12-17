"use client"

import * as React from "react"

import { type ValidationLabels, defaultValidationLabels } from "./validation-labels"

/**
 * The validation words `UIProvider` hands down. Apart from
 * `validation-labels.ts` so the texts and `defaultValidationLabels` stay
 * importable in a Server Component, where React has no `createContext`.
 */
export const ValidationLabelsContext =
  React.createContext<ValidationLabels>(defaultValidationLabels)
