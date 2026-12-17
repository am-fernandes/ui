/** Mounted instances, oldest first. Each component decides how the first takes over. */
export function createInstanceRegistry<T extends object>() {
  const instances = new Set<T>()
  const listeners = new Set<() => void>()

  function notify() {
    for (const listener of listeners) listener()
  }

  return {
    get size() {
      return instances.size
    },
    first: () => instances.values().next().value,
    has: (instance: T) => instances.has(instance),
    add(instance: T) {
      instances.add(instance)
      notify()
    },
    remove(instance: T) {
      if (instances.delete(instance)) notify()
    },
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}
