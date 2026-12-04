"use client"

import type { PaginationState } from "@tanstack/react-table"
import * as React from "react"

const INITIAL_PAGINATION: PaginationState = { pageIndex: 0, pageSize: 20 }

function sameDeps(a: readonly unknown[], b: readonly unknown[]) {
  return a.length === b.length && a.every((value, index) => Object.is(value, b[index]))
}

/**
 * Volta à página 0 quando algum valor de `resetDeps` muda (comparação com
 * `Object.is`, como no `useEffect`). Passe primitivos: um objeto criado a
 * cada render muda a cada render.
 */
export function useTablePagination(resetDeps: readonly unknown[]): {
  pageIndex: number
  onPaginationChange: (updater: React.SetStateAction<PaginationState>) => void
} {
  const [state, setState] = React.useState({ resetDeps, pagination: INITIAL_PAGINATION })

  let current = state
  if (!sameDeps(state.resetDeps, resetDeps)) {
    current = { resetDeps, pagination: { ...state.pagination, pageIndex: 0 } }
    setState(current)
  }

  const onPaginationChange = React.useCallback((updater: React.SetStateAction<PaginationState>) => {
    setState((prev) => ({
      ...prev,
      pagination: typeof updater === "function" ? updater(prev.pagination) : updater,
    }))
  }, [])

  return { pageIndex: current.pagination.pageIndex, onPaginationChange }
}
