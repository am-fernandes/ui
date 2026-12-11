"use client"

import type * as React from "react"

import { cn } from "@/lib/utils"
import type { ClosedDomProps } from "../primitives/_internal/dom-props"
import { omitStyleProps } from "../primitives/_internal/strip-style-props"
import { ButtonGroup } from "../primitives/button-group"

export type FormLayoutColumns = 1 | 2 | 3

// The columns follow the room the form has, not the screen: a form in a
// Dialog stays in one column on a wide monitor. 2 columns from 512px of its
// own width, 3 from 768px.
const columnsClass: Record<FormLayoutColumns, string> = {
  1: "",
  2: "@lg:grid-cols-2",
  3: "@lg:grid-cols-2 @3xl:grid-cols-3",
}

// A field that needs the width takes the whole row by itself: a Textarea, a
// FileUpload (as the field, or inside its label's shell).
const wideFields = cn(
  "[&>[data-slot=textarea]]:col-span-full [&>:has([data-slot=textarea])]:col-span-full",
  "[&>[data-slot=file-upload]]:col-span-full [&>:has([data-slot=file-upload])]:col-span-full",
)

export interface FormLayoutProps extends ClosedDomProps<React.HTMLAttributes<HTMLDivElement>> {
  /** The fields, each one a cell. A `FormRow` takes a whole row. */
  children: React.ReactNode
  /**
   * How many columns the fields fill when the form has room. They follow the
   * form's own width, not the screen's: 2 from 512px, 3 from 768px; under
   * that, one column. A `Textarea` or a `FileUpload` takes a whole row.
   * @default 2
   */
  columns?: FormLayoutColumns
  /**
   * The form's buttons, in the last row at the right: the secondary one
   * (`outline`, `ghost`) before the main one. On a phone they stack, full
   * width. In a `Dialog` or `Sheet`, leave it out: give the modal a
   * `primaryAction` with `form` (the `id` of your `<form>`) and a
   * `secondaryAction`, and its footer draws them.
   */
  actions?: React.ReactNode
  ref?: React.Ref<HTMLDivElement>
}

/**
 * The grid of a form: fields in columns with a fixed space, wide fields on a
 * row of their own, the buttons at the end. Labels at the left
 * (`labelPosition="left"`) line up in a 160px column. In place of `grid gap-4
 * sm:grid-cols-2` and `sm:col-span-2` wrappers. Goes inside your `<form>`.
 */
function FormLayout({ children, columns = 2, actions, ref, ...rawProps }: FormLayoutProps) {
  const props = omitStyleProps(rawProps)
  return (
    <div
      ref={ref}
      {...props}
      data-slot="form-layout"
      data-columns={columns}
      // Fields with `labelPosition="left"` line their labels up in a 160px
      // column, without a width set by the app.
      className="@container [--field-label-width:10rem]"
    >
      <div
        data-slot="form-layout-grid"
        className={cn("grid min-w-0 grid-cols-1 gap-4", columnsClass[columns], wideFields)}
      >
        {children}
        {actions != null ? (
          <div data-slot="form-layout-actions" className="col-span-full">
            <ButtonGroup align="end">{actions}</ButtonGroup>
          </div>
        ) : null}
      </div>
    </div>
  )
}

FormLayout.displayName = "FormLayout"

export interface FormRowProps extends ClosedDomProps<React.HTMLAttributes<HTMLDivElement>> {
  children: React.ReactNode
  ref?: React.Ref<HTMLDivElement>
}

/**
 * A row the whole width of a `FormLayout`: a field that needs the room (an
 * address), a group of checkboxes, a note between the fields.
 */
function FormRow({ children, ref, ...rawProps }: FormRowProps) {
  const props = omitStyleProps(rawProps)
  return (
    <div ref={ref} {...props} data-slot="form-row" className="col-span-full min-w-0">
      {children}
    </div>
  )
}

FormRow.displayName = "FormRow"

export { FormLayout, FormRow }
