export function isTourPress(event: Event) {
  const target = event.target
  return target instanceof Element && target.closest('[data-slot="tour-step"]') !== null
}
