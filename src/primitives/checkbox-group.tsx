"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { CheckboxBox } from "./_internal/checkbox-box"
import { useComposedRefs } from "./_internal/compose-refs"
import type { ClosedDomProps } from "./_internal/dom-props"
import { formOf } from "./_internal/form-of"
import { Label } from "./_internal/label"
import { mergeLabels, useLibraryLabels } from "./_internal/library-labels"
import { RequiredProxy } from "./_internal/required-proxy"
import { omitStyleProps } from "./_internal/strip-style-props"
import { useControllableState, useSettleAfterEvent } from "./_internal/use-controllable-state"
import { useFieldIds } from "./_internal/use-field-ids"
import { useNativeError } from "./_internal/use-native-error"

export interface CheckboxGroupOption {
  value: string
  label: React.ReactNode
  /** A line under the label: what checking it means ("Pode aprovar propostas"). */
  description?: React.ReactNode
  disabled?: boolean
}

export interface CheckboxGroupLabels {
  /**
   * Read with the group's name when it is `required`: a group cannot be
   * `aria-required`, so its name says it.
   */
  required: string
}

export const defaultCheckboxGroupLabels: CheckboxGroupLabels = {
  required: "obrigatório",
}

export interface CheckboxGroupProps
  extends Omit<ClosedDomProps<React.HTMLAttributes<HTMLDivElement>>, "id" | "onChange"> {
  /** The question the options answer ("Interesses"): the name of the group. */
  label?: React.ReactNode
  description?: React.ReactNode
  error?: string
  /** The options, in order. Up to about six; more, a `Combobox multiple`. */
  options: CheckboxGroupOption[]
  /** The checked values, controlled, in the order of `options`. */
  value?: string[]
  /** The values checked at first, when the group keeps its own. */
  defaultValue?: string[]
  /** Receives every checked value, in the order of `options`. */
  onValueChange?: (value: string[]) => void
  /** @default "vertical" */
  orientation?: "vertical" | "horizontal"
  /**
   * At least one option checked. The group is announced as required, and a
   * native form stops with "Marque pelo menos uma opção." under it.
   */
  required?: boolean
  disabled?: boolean
  /**
   * Só leitura: as opções mostram o estado, recebem foco e vão no
   * formulário, mas nenhum clique (nem o "selecionar todos") muda o valor.
   * Com `required`, o formulário não exige uma opção marcada.
   */
  readOnly?: boolean
  /** Sends each checked option in a native form, as `name=value`. */
  name?: string
  /** The id of the `<form>` the values go with, when the group is outside it. */
  form?: string
  /**
   * A box above the options that checks or clears them all, with this text
   * ("Todas as permissões"). Shows the mixed state while only some are
   * checked; the options are indented under it. It is not sent in the form.
   */
  selectAll?: React.ReactNode
  /** Texts of the group. Defaults in `defaultCheckboxGroupLabels`. */
  labels?: Partial<CheckboxGroupLabels>
  id?: string
  ref?: React.Ref<HTMLDivElement>
}

const NONE: string[] = []

/** `values`, in the order of `options`; values no option has stay at the end. */
function inOptionOrder(options: CheckboxGroupOption[], values: Set<string>): string[] {
  const known = new Set(options.map((option) => option.value))
  return [
    ...options.filter((option) => values.has(option.value)).map((option) => option.value),
    ...[...values].filter((value) => !known.has(value)),
  ]
}

/**
 * Several choices out of a short list ("Interesses: Apartamento, Casa,
 * Terreno"): the checkbox version of `RadioGroup`, with the same name,
 * description, error and orientation. One `Checkbox` stays for a single yes
 * or no ("Aceito os termos").
 */
function CheckboxGroup({
  id,
  label,
  description,
  error: errorProp,
  required,
  disabled,
  readOnly,
  orientation = "vertical",
  options,
  value: valueProp,
  defaultValue,
  onValueChange,
  name,
  form,
  selectAll,
  labels,
  "aria-describedby": describedBy,
  ref,
  ...props
}: CheckboxGroupProps) {
  const ids = useFieldIds(id)
  const isReadOnly = Boolean(readOnly) && !disabled
  const l = mergeLabels(defaultCheckboxGroupLabels, useLibraryLabels("checkboxGroup"), labels)
  const [error, fieldRef] = useNativeError(errorProp, ids.controlId)
  const [value, setStoredValue] = useControllableState<string[]>(
    valueProp,
    defaultValue ?? NONE,
    onValueChange,
  )
  // The value of this event: two changes in one event (a select-all, a reset)
  // build on each other, and the same options again are not reported. After
  // the event it is the rendered value again: a controlled parent that
  // refused the change does not render, and the next click starts from what
  // it kept.
  const latest = React.useRef(value)
  latest.current = value
  const settle = useSettleAfterEvent(() => {
    latest.current = value
  })
  const setValue = (next: string[]) => {
    const previous = latest.current
    if (next.length === previous.length && next.every((item, index) => item === previous[index]))
      return
    latest.current = next
    settle()
    setStoredValue(next)
  }

  // A form reset brings back the options the group was created with. The
  // group handles it before its boxes (capture), which Radix would otherwise
  // reset one by one, each reporting a value on the way.
  const initialValue = React.useRef(value)
  const resetting = React.useRef(false)
  const [node, setNode] = React.useState<HTMLDivElement | null>(null)
  const composedRef = useComposedRefs(ref, setNode)
  const onReset = React.useRef(() => {})
  onReset.current = () => {
    resetting.current = true
    setTimeout(() => {
      resetting.current = false
    }, 0)
    setValue(initialValue.current)
  }
  React.useEffect(() => {
    const target = formOf(node, form)
    if (!target) return
    const handleReset = () => onReset.current()
    target.addEventListener("reset", handleReset, true)
    return () => target.removeEventListener("reset", handleReset, true)
  }, [node, form])

  const checked = new Set(value)
  const hasError = error != null && error !== ""
  const hasDescription = description != null && description !== ""
  const hasLabel = label != null && label !== ""
  const hasSelectAll = selectAll != null && selectAll !== ""
  const optionId = (index: number) => `${ids.controlId}-option-${index}`
  // Named by `aria-label` (no visible label to carry it), the required text
  // is read from the description instead.
  const requiredHintId = required && !hasLabel ? `${ids.controlId}-required` : undefined

  const toggle = (optionValue: string, on: boolean) => {
    if (resetting.current) return
    const next = new Set(latest.current)
    if (on) next.add(optionValue)
    else next.delete(optionValue)
    setValue(inOptionOrder(options, next))
  }

  // "Select all" acts on the options a person can change: a disabled option
  // keeps its state, checked or not.
  const enabled = options.filter((option) => !option.disabled)
  const enabledOn = enabled.filter((option) => checked.has(option.value)).length
  const allState: boolean | "indeterminate" =
    enabled.length > 0 && enabledOn === enabled.length
      ? true
      : enabledOn === 0
        ? false
        : "indeterminate"
  const toggleAll = () => {
    // A reset also resets this box, which would check or clear every option.
    if (resetting.current) return
    const next = new Set(latest.current)
    for (const option of enabled) {
      if (allState === true) next.delete(option.value)
      else next.add(option.value)
    }
    setValue(inOptionOrder(options, next))
  }

  return (
    <div
      ref={fieldRef}
      data-slot="checkbox-group-field"
      data-disabled={disabled ? "" : undefined}
      data-readonly={isReadOnly ? "" : undefined}
      // A disabled group dims once, here: name, options and messages.
      className={cn("flex w-full flex-col gap-1.5", disabled && "opacity-50")}
    >
      {hasLabel ? (
        <Label
          as="span"
          required={required}
          // A group cannot be `aria-required`: its name says it.
          requiredText={l.required}
          id={ids.labelId}
        >
          {label}
        </Label>
      ) : null}
      {hasDescription ? (
        <p id={ids.descriptionId} className="text-xs text-muted-foreground">
          {description}
        </p>
      ) : null}
      <div
        ref={composedRef}
        id={ids.controlId}
        // biome-ignore lint/a11y/useSemanticElements: a <fieldset> needs its <legend> inside, and the name, description and error sit around the options, as in RadioGroup.
        role="group"
        data-slot="checkbox-group"
        data-orientation={orientation}
        // The options of a disabled group are part of an inactive control.
        aria-disabled={disabled || undefined}
        aria-labelledby={hasLabel ? ids.labelId : undefined}
        aria-describedby={ids.describedBy(
          { description: hasDescription, error: hasError },
          requiredHintId,
          describedBy,
        )}
        {...omitStyleProps(props)}
        // 8px between rows of 20px, as in a RadioGroup.
        className="grid gap-2"
      >
        {hasSelectAll ? (
          <div data-slot="checkbox-group-select-all" className="flex items-start gap-2">
            <CheckboxBox
              id={`${ids.controlId}-all`}
              data-slot="checkbox-group-select-all-box"
              checked={allState}
              onCheckedChange={toggleAll}
              disabled={disabled || enabled.length === 0}
              readOnly={isReadOnly}
              invalid={hasError}
              aria-controls={options.map((_, index) => optionId(index)).join(" ")}
            />
            <Label
              htmlFor={`${ids.controlId}-all`}
              disabled={Boolean(disabled || isReadOnly || enabled.length === 0)}
              className="font-normal"
            >
              {selectAll}
            </Label>
          </div>
        ) : null}
        <div
          data-slot="checkbox-group-options"
          className={cn(
            orientation === "horizontal" ? "flex flex-row flex-wrap gap-x-6 gap-y-2" : "grid gap-2",
            // Under "select all": 16px of its box and the 8px gap to its label.
            hasSelectAll && "pl-6",
          )}
        >
          {options.map((option, index) => {
            const itemId = optionId(index)
            const hasOptionDescription = option.description != null && option.description !== ""
            return (
              <div
                key={option.value}
                data-slot="checkbox-group-option"
                // Its label and description are part of an inactive control:
                // exempt from text contrast, like a disabled group.
                aria-disabled={option.disabled || undefined}
                className={cn(
                  "flex items-start gap-2",
                  // One option disabled: its row dims, box and label together.
                  // Not inside a disabled group, which is already dimmed.
                  option.disabled && !disabled && "opacity-50",
                )}
              >
                <CheckboxBox
                  id={itemId}
                  data-slot="checkbox-group-item"
                  name={name}
                  value={option.value}
                  form={form}
                  checked={checked.has(option.value)}
                  onCheckedChange={(state) => toggle(option.value, state === true)}
                  disabled={disabled || option.disabled}
                  readOnly={isReadOnly}
                  invalid={hasError}
                  aria-invalid={hasError ? true : undefined}
                  aria-describedby={hasOptionDescription ? `${itemId}-description` : undefined}
                />
                <div className="flex flex-col gap-0.5">
                  <Label
                    htmlFor={itemId}
                    disabled={Boolean(disabled || isReadOnly || option.disabled)}
                    className="font-normal"
                  >
                    {option.label}
                  </Label>
                  {hasOptionDescription ? (
                    <p id={`${itemId}-description`} className="text-xs text-muted-foreground">
                      {option.description}
                    </p>
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      </div>
      {requiredHintId ? (
        <span id={requiredHintId} className="sr-only">
          {l.required}
        </span>
      ) : null}
      {required &&
      !disabled &&
      !isReadOnly &&
      !options.some((option) => checked.has(option.value)) ? (
        <RequiredProxy kind="check-group" form={form} />
      ) : null}
      {hasError ? (
        <p id={ids.errorId} role="alert" className="text-xs text-destructive-text">
          {error}
        </p>
      ) : null}
    </div>
  )
}

CheckboxGroup.displayName = "CheckboxGroup"

export { CheckboxGroup }
