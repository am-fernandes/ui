import { render } from "@testing-library/react"
import { type MockInstance, afterEach, beforeEach, describe, expect, it, vi } from "vitest"

// The warning is once per page: each test loads a fresh copy of the module.
async function freshToast() {
  vi.resetModules()
  return import("./sonner")
}

describe("toast with no Toaster mounted", () => {
  let warn: MockInstance<typeof console.warn>
  beforeEach(() => {
    warn = vi.spyOn(console, "warn").mockImplementation(() => {})
  })
  afterEach(() => {
    warn.mockRestore()
  })

  const noToaster = () =>
    warn.mock.calls.filter(([message]) => String(message).includes("no <Toaster />"))

  it("warns once, a tick later, outside production", async () => {
    const { toast } = await freshToast()
    toast("Salvo")
    toast.error("Falhou")
    expect(noToaster()).toHaveLength(0)
    await new Promise((resolve) => setTimeout(resolve, 10))
    expect(noToaster()).toHaveLength(1)
  })

  it("says nothing when a Toaster is mounted", async () => {
    const { toast, Toaster } = await freshToast()
    render(<Toaster />)
    toast("Salvo")
    await new Promise((resolve) => setTimeout(resolve, 10))
    expect(noToaster()).toHaveLength(0)
  })

  it("says nothing for a toast fired before the Toaster's first commit", async () => {
    const { toast, Toaster } = await freshToast()
    function Child() {
      toast("Bem-vindo")
      return null
    }
    render(
      <>
        <Child />
        <Toaster />
      </>,
    )
    await new Promise((resolve) => setTimeout(resolve, 10))
    expect(noToaster()).toHaveLength(0)
  })
})
