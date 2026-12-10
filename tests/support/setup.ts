import "@testing-library/jest-dom/vitest";

// jsdom has no layout engine, so it ships without ResizeObserver.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
