/**
 * The `<form>` a field belongs to: the one its `form="id"` names when it sits
 * outside it, else the one around it.
 */
export function formOf(node: Element | null | undefined, formId?: string): HTMLFormElement | null {
  if (node == null) return null
  const target = formId ? node.ownerDocument.getElementById(formId) : node.closest("form")
  return target instanceof HTMLFormElement ? target : null
}
