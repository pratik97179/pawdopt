import { describe, expect, it } from "vitest";
import { PHOTO_WIDTHS, photoVariantPath } from "./PhotoVariants";

describe("photoVariantPath", () => {
  it.each(PHOTO_WIDTHS)("points at the %i px WebP", (width) => {
    expect(photoVariantPath("/seed/juniper", width)).toBe(
      `/seed/juniper-${width}.webp`,
    );
  });
});
