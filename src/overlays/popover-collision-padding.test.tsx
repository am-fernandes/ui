import { render } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

const contentProps = vi.hoisted(() => ({ current: {} as Record<string, unknown> }))

vi.mock("@radix-ui/react-popover", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@radix-ui/react-popover")>()
  return {
    ...actual,
    Content: (props: Record<string, unknown>) => {
      contentProps.current = props
      return null
    },
  }
})

import { Popover } from "./popover"

describe("Popover placement", () => {
  beforeEach(() => {
    contentProps.current = {}
  })

  it("keeps the library's 4px from the trigger and 8px from the edges of the screen", () => {
    render(
      <Popover open aria-label="c">
        <p>c</p>
      </Popover>,
    )
    expect(contentProps.current.sideOffset).toBe(4)
    expect(contentProps.current.collisionPadding).toBe(8)
  })

  it("takes no free distance in px", () => {
    // @ts-expect-error the distances are the library's
    void (<Popover open sideOffset={12} collisionPadding={16} />)
  })
})
