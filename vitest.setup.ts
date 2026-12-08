import "@testing-library/jest-dom/vitest"

// Node 22+/26 ships an experimental global `localStorage` that is `undefined`
// unless `--localstorage-file` is passed. That getter shadows jsdom's Storage
// and breaks every theme/AppShell test. Install an in-memory Storage with own
// methods so `vi.spyOn(window.localStorage, "setItem")` works in unit tests.
if (typeof window !== "undefined" && window.localStorage == null) {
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
