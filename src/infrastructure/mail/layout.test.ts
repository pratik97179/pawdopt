import { describe, expect, it } from "vitest";
import { extractLinks } from "./links";
import { renderEmail } from "./templates/layout";

describe("renderEmail", () => {
  const content = {
    heading: "Sign in",
    paragraphs: ["Tap the button <now>."],
    action: { label: "Sign in", url: "https://x.test/cb?a=1&b=2" },
    footnote: "Ignore this if it was not you.",
  };

  it("escapes text and keeps the brand colours", () => {
    const { html } = renderEmail(content);

    expect(html).toContain("Tap the button &lt;now&gt;.");
    expect(html).toContain("#FBF8F4");
  });

  it("includes the link in html and text", () => {
    const { html, text } = renderEmail(content);

    expect(extractLinks(html)).toEqual(["https://x.test/cb?a=1&b=2"]);
    expect(text).toContain("Sign in: https://x.test/cb?a=1&b=2");
    expect(text).toContain("Ignore this if it was not you.");
  });

  it("omits the button when there is no action", () => {
    expect(renderEmail({ heading: "Hi", paragraphs: [] }).html).not.toContain(
      "<a ",
    );
  });
});

describe("extractLinks", () => {
  it("returns distinct http links only", () => {
    const html =
      '<a href="https://a.test/x">1</a><a href="https://a.test/x">2</a><a href="mailto:a@b.c">3</a>';

    expect(extractLinks(html)).toEqual(["https://a.test/x"]);
  });
});
