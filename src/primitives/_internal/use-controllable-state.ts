import * as React from "react"

/**
 * A value that a parent may control (`value` given) or leave to the component
 * (`defaultValue`). The setter reports a change through `onChange` only when
 * the value really changes, and keeps it in local state when uncontrolled.
 */
export function useControllableState<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): [T, (next: T) => void] {
  const [local, setLocal] = React.useState(defaultValue)
  const isControlled = value !== undefined
  const current = isControlled ? value : local

  const latest = React.useRef({ current, isControlled, onChange })
  latest.current = { current, isControlled, onChange }
  const pendingSettle = useSettleAfterEvent(() => {
    latest.current = { ...latest.current, current }
  })

  const setValue = React.useCallback(
    (next: T) => {
      const { current: previous, isControlled: controlled, onChange: report } = latest.current
      if (Object.is(previous, next)) return
      // Two calls in the same event (a form reset that Radix handles and the
      // component handles too) must report once: the second compares with the
      // first, not with the value of the last render. Only for this event: a
      // parent that refuses the change does not render again, and the next
      // event must start from the value it kept.
      latest.current = { ...latest.current, current: next }
      pendingSettle()
      if (!controlled) setLocal(next)
      report?.(next)
    },
    [pendingSettle],
  )

  return [current, setValue]
}

/**
 * Runs `settle` once the current event is over (the next task). Code that
 * builds on a value set earlier in the same event keeps that value in a ref;
 * `settle` puts back the value of the last render. A render in between (the
 * parent accepted, or the component is uncontrolled) already did the same, so
 * this only matters when a controlled parent refused the change and nothing
 * rendered again. `settle` is read at the time it runs: the latest render's.
 */
export function useSettleAfterEvent(settle: () => void): () => void {
  const latestSettle = React.useRef(settle)
  latestSettle.current = settle
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  React.useEffect(
    () => () => {
      if (timer.current !== null) clearTimeout(timer.current)
    },
    [],
  )
  return React.useCallback(() => {
    if (timer.current !== null) return
    timer.current = setTimeout(() => {
      timer.current = null
      latestSettle.current()
    }, 0)
  }, [])
}
