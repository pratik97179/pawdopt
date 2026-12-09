type Rgba = [number, number, number, number];

/**
 * Reads the first colour in a CSS value.
 * @param value hex, rgb() or rgba() colour, possibly inside a gradient
 * @returns channels 0-255 and alpha 0-1
 */
function parseColor(value: string): Rgba {
  const hex = value.match(/#([0-9a-f]{6})/i)?.[1];
  if (hex) {
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
    return [r, g, b, 1];
  }
  const channels = value.match(/rgba?\(([^)]+)\)/)?.[1];
  if (!channels) throw new Error(`Not a colour: ${value}`);
  const [r, g, b, a = 1] = channels.split(",").map(Number);
  return [r, g, b, a];
}

/** WCAG relative luminance of an opaque colour. */
function luminance(rgb: number[]): number {
  const [r, g, b] = rgb.map((channel) => {
    const c = channel / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * WCAG contrast ratio of a colour drawn on an opaque background.
 * @param foreground colour, alpha is blended over the background
 * @param background opaque colour
 * @returns ratio from 1 to 21
 */
export function contrastRatio(foreground: string, background: string): number {
  const [r, g, b, alpha] = parseColor(foreground);
  const base = parseColor(background).slice(0, 3);
  const blended = [r, g, b].map((c, i) => c * alpha + base[i] * (1 - alpha));
  const [light, dark] = [luminance(blended), luminance(base)].sort(
    (x, y) => y - x,
  );
  return (light + 0.05) / (dark + 0.05);
}
