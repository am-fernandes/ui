"use client"

import type { PaginationState } from "@tanstack/react-table"
import * as React from "react"

const INITIAL_PAGINATION: PaginationState = { pageIndex: 0, pageSize: 20 }

/**
 * Volta à página 0 quando os valores de `resetDeps` mudam, comparados pelo
 * JSON: funções e `undefined` viram `null`, e BigInt ou referência circular
 * lançam erro no render.
 */
export function useTablePagination(resetDeps: readonly unknown[]): {
  pageIndex: number
  onPaginationChange: (updater: React.SetStateAction<PaginationState>) => void
} {
  const resetKey = JSON.stringify(resetDeps)
  const [state, setState] = React.useState({ resetKey, pagination: INITIAL_PAGINATION })

  let current = state
  if (state.resetKey !== resetKey) {
    current = { resetKey, pagination: { ...state.pagination, pageIndex: 0 } }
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
