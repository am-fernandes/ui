/**
 * How many pages a pager has: from the items (`totalItems` over `pageSize`)
 * or as given (`totalPages`), never fewer than one. `undefined` when neither
 * is known (a cursor pager).
 */
export function totalPageCount(totalItems?: number, totalPages?: number, pageSize = 10) {
  if (totalItems != null && Number.isFinite(totalItems)) {
    return Math.max(1, Math.ceil(Math.max(0, totalItems) / pageSize))
  }
  if (totalPages != null && Number.isFinite(totalPages)) {
    return Math.max(1, Math.floor(totalPages))
  }
  return undefined
}
