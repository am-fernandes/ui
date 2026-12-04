import { act, renderHook } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { useTablePagination } from "./use-table-pagination"

describe("useTablePagination", () => {
  it("começa na página 0", () => {
    const { result } = renderHook(() => useTablePagination([]))

    expect(result.current.pageIndex).toBe(0)
  })

  it("aceita a troca de página com valor direto e com updater", () => {
    const { result } = renderHook(() => useTablePagination([]))

    act(() => result.current.onPaginationChange({ pageIndex: 2, pageSize: 20 }))
    expect(result.current.pageIndex).toBe(2)

    act(() =>
      result.current.onPaginationChange((prev) => ({ ...prev, pageIndex: prev.pageIndex + 1 })),
    )
    expect(result.current.pageIndex).toBe(3)
  })

  it("volta à página 0 quando as dependências de reset mudam", () => {
    const { result, rerender } = renderHook(({ deps }) => useTablePagination(deps), {
      initialProps: { deps: ["ativo"] },
    })
    act(() => result.current.onPaginationChange({ pageIndex: 2, pageSize: 20 }))

    rerender({ deps: ["inativo"] })

    expect(result.current.pageIndex).toBe(0)
  })

  it("mantém a página quando as dependências têm os mesmos valores em outro array", () => {
    const { result, rerender } = renderHook(({ deps }) => useTablePagination(deps), {
      initialProps: { deps: ["ativo", 1] },
    })
    act(() => result.current.onPaginationChange({ pageIndex: 2, pageSize: 20 }))

    rerender({ deps: ["ativo", 1] })

    expect(result.current.pageIndex).toBe(2)
  })

  it("não entra em loop com um literal criado no corpo do componente", () => {
    const { result, rerender } = renderHook(({ status }) => useTablePagination([{ status }]), {
      initialProps: { status: "ativo" },
    })
    act(() => result.current.onPaginationChange({ pageIndex: 2, pageSize: 20 }))

    rerender({ status: "ativo" })
    expect(result.current.pageIndex).toBe(2)

    rerender({ status: "inativo" })
    expect(result.current.pageIndex).toBe(0)
  })

  it("não renderiza a página antiga no mesmo ciclo em que o reset acontece", () => {
    const pagesSeen: number[] = []
    const { result, rerender } = renderHook(
      ({ deps }) => {
        const { pageIndex, onPaginationChange } = useTablePagination(deps)
        pagesSeen.push(pageIndex)
        return { pageIndex, onPaginationChange }
      },
      { initialProps: { deps: ["ativo"] } },
    )
    act(() => result.current.onPaginationChange({ pageIndex: 2, pageSize: 20 }))
    pagesSeen.length = 0

    rerender({ deps: ["inativo"] })

    expect(pagesSeen).not.toContain(2)
    expect(result.current.pageIndex).toBe(0)
  })

  it("volta à página 0 quando um filtro em Set vira array e muda de conteúdo", () => {
    const { result, rerender } = renderHook(({ filtros }) => useTablePagination([[...filtros]]), {
      initialProps: { filtros: new Set(["ativo"]) },
    })
    act(() => result.current.onPaginationChange({ pageIndex: 2, pageSize: 20 }))
    expect(result.current.pageIndex).toBe(2)

    rerender({ filtros: new Set(["inativo"]) })

    expect(result.current.pageIndex).toBe(0)
  })
})
