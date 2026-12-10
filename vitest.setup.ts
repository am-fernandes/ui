import "@testing-library/jest-dom/vitest"

// Always the same in-memory Storage, whatever the machine. Node 26 ships an
// experimental global `localStorage` that is `undefined` unless
// `--localstorage-file` is passed, and it shadows jsdom's; older Node keeps
// jsdom's real `Storage`. On a real `Storage`, `vi.spyOn(localStorage,
// "setItem")` stores a key named "setItem" instead of replacing the method, so
// a test that passes on one machine fails on the other. Own methods here make
// every spy work, on a developer's Node and in CI alike.
if (typeof window !== "undefined") {
  const store = new Map<string, string>()
  const memoryStorage = {
    get length() {
      return store.size
    },
    clear() {
      store.clear()
    },
    getItem(key: string) {
      return store.has(key) ? (store.get(key) ?? null) : null
    },
    key(index: number) {
      return [...store.keys()][index] ?? null
    },
    removeItem(key: string) {
      store.delete(key)
    },
    setItem(key: string, value: string) {
      store.set(String(key), String(value))
    },
  } satisfies Storage
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    enumerable: true,
    value: memoryStorage,
  })
}

// jsdom does not implement matchMedia. Stub it for components that rely on
// media-query hooks (e.g. useIsMobile -> AppShell).
if (typeof window !== "undefined" && !window.matchMedia) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  })
}

// jsdom does not implement ResizeObserver. Stub it for cmdk/recharts/etc.
if (typeof globalThis !== "undefined" && !("ResizeObserver" in globalThis)) {
  ;(globalThis as unknown as { ResizeObserver: unknown }).ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}

// jsdom does not implement Element.scrollIntoView (used by cmdk).
if (
  typeof Element !== "undefined" &&
  !(Element.prototype as unknown as { scrollIntoView?: unknown }).scrollIntoView
) {
  ;(Element.prototype as unknown as { scrollIntoView: () => void }).scrollIntoView = () => {}
}

// jsdom lacks IntersectionObserver (used by Image/Video lazy loading).
if (typeof globalThis !== "undefined" && !("IntersectionObserver" in globalThis)) {
  ;(globalThis as unknown as { IntersectionObserver: unknown }).IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return []
    }
  }
}

// jsdom does not implement URL.createObjectURL / revokeObjectURL (used by FileUpload thumbnails).
if (typeof URL !== "undefined" && typeof URL.createObjectURL === "undefined") {
  let counter = 0
  ;(URL as unknown as { createObjectURL: (obj: Blob) => string }).createObjectURL = () =>
    `blob:test-${++counter}`
  ;(URL as unknown as { revokeObjectURL: (url: string) => void }).revokeObjectURL = () => {}
}
