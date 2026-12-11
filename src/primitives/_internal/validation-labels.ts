import * as React from "react"

/**
 * The words under a field the browser stopped a submit on, one per kind of
 * failure. The library's, in pt-BR, the same in every browser; the app swaps
 * them in `<UIProvider labels={{ validation: {…} }}>`. A message the app set
 * itself (`setCustomValidity`) is shown as it is.
 */
export interface ValidationLabels {
  /** A required text field left empty. */
  valueMissing: string
  /** A required choice (`Select`, `Combobox`, `RadioGroup`, `SegmentedControl`) with nothing chosen. */
  valueMissingChoice: string
  /** A required `Checkbox` or `Switch` left off. */
  valueMissingCheck: string
  /** A required `CheckboxGroup` with no option checked. */
  valueMissingCheckGroup: string
  /** A required file field with no file. */
  valueMissingFile: string
  /** `type="email"` with something that is not an e-mail. */
  typeMismatchEmail: string
  /** `type="url"` with something that is not an address. */
  typeMismatchUrl: string
  /** `pattern` not matched. `hint` is the field's `title`, or "". */
  patternMismatch: (hint: string) => string
  /** Shorter than `minLength`. */
  tooShort: (minLength: number, length: number) => string
  /** Longer than `maxLength`. */
  tooLong: (maxLength: number, length: number) => string
  /** Below `min`. */
  rangeUnderflow: (min: string) => string
  /** Above `max`. */
  rangeOverflow: (max: string) => string
  /** Off the `step`. */
  stepMismatch: string
  /** Something the field cannot read as a value. */
  badInput: string
}

export const defaultValidationLabels: ValidationLabels = {
  valueMissing: "Preencha este campo.",
  valueMissingChoice: "Escolha uma opção.",
  valueMissingCheck: "Marque esta opção para continuar.",
  valueMissingCheckGroup: "Marque pelo menos uma opção.",
  valueMissingFile: "Escolha um arquivo.",
  typeMismatchEmail: "Digite um e-mail válido, como nome@empresa.com.br.",
  typeMismatchUrl: "Digite um endereço completo, começando com https://.",
  patternMismatch: (hint) => (hint ? `Use o formato pedido: ${hint}.` : "Use o formato pedido."),
  tooShort: (minLength, length) =>
    `Use pelo menos ${minLength} caracteres (agora ${length === 1 ? "há 1" : `são ${length}`}).`,
  tooLong: (maxLength) => `Use no máximo ${maxLength} caracteres.`,
  rangeUnderflow: (min) => `O valor mínimo é ${min}.`,
  rangeOverflow: (max) => `O valor máximo é ${max}.`,
  stepMismatch: "Use um dos valores permitidos.",
  badInput: "Digite um valor válido.",
}

export const ValidationLabelsContext =
  React.createContext<ValidationLabels>(defaultValidationLabels)

type FormControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

/** Which `valueMissing` text fits: what the person has to do. */
function missingKind(control: FormControl): "text" | "choice" | "check" | "check-group" | "file" {
  const declared = control.dataset.requiredKind
  if (
    declared === "choice" ||
    declared === "check" ||
    declared === "check-group" ||
    declared === "file"
  )
    return declared
  if (control instanceof HTMLSelectElement) return "choice"
  if (control instanceof HTMLInputElement) {
    if (control.type === "radio") return "choice"
    if (control.type === "checkbox") return "check"
    if (control.type === "file") return "file"
  }
  return "text"
}

/**
 * The message for an invalid control: the app's own (`setCustomValidity`),
 * else the library's for the first failure, else the browser's.
 */
export function validationMessageOf(control: FormControl, labels: ValidationLabels): string {
  const v = control.validity
  if (v.customError) return control.validationMessage
  if (v.valueMissing) {
    const kind = missingKind(control)
    if (kind === "choice") return labels.valueMissingChoice
    if (kind === "check") return labels.valueMissingCheck
    if (kind === "check-group") return labels.valueMissingCheckGroup
    if (kind === "file") return labels.valueMissingFile
    return labels.valueMissing
  }
  if (v.typeMismatch && control instanceof HTMLInputElement) {
    if (control.type === "email") return labels.typeMismatchEmail
    if (control.type === "url") return labels.typeMismatchUrl
  }
  if (v.badInput) return labels.badInput
  if (v.patternMismatch) return labels.patternMismatch(control.getAttribute("title") ?? "")
  const length = control.value.length
  if (v.tooShort && !(control instanceof HTMLSelectElement)) {
    return labels.tooShort(control.minLength, length)
  }
  if (v.tooLong && !(control instanceof HTMLSelectElement)) {
    return labels.tooLong(control.maxLength, length)
  }
  if (v.rangeUnderflow && control instanceof HTMLInputElement)
    return labels.rangeUnderflow(control.min)
  if (v.rangeOverflow && control instanceof HTMLInputElement)
    return labels.rangeOverflow(control.max)
  if (v.stepMismatch) return labels.stepMismatch
  return control.validationMessage
}
