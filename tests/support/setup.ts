import "@testing-library/jest-dom/vitest";

// jsdom has no layout engine, so it ships without ResizeObserver.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// jsdom has no media queries or Web Animations: no query matches and every animation is already over.
if (typeof window !== "undefined") {
  window.matchMedia ??= (media) =>
    Object.assign(new EventTarget(), {
      media,
      matches: false,
      onchange: null,
      addListener() {},
      removeListener() {},
    });
  Element.prototype.animate ??= () =>
    Object.assign(new EventTarget(), {
      finished: Promise.resolve(),
      playState: "finished",
      cancel() {},
      finish() {},
      commitStyles() {},
    }) as unknown as Animation;
  // jsdom has the audio element but cannot play it.
  HTMLMediaElement.prototype.play = () => Promise.resolve();
  HTMLMediaElement.prototype.pause = () => {};
}
