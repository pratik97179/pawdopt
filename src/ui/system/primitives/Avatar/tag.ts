const TAG_SHAPES = ["bone", "heart", "house"] as const;
const TAG_TONES = ["ember", "moss", "rust", "ink"] as const;

export type TagShape = (typeof TAG_SHAPES)[number];
export type TagTone = (typeof TAG_TONES)[number];

/**
 * The look of someone's name tag, always the same for the same name.
 * @param name display name
 * @returns the engraved initial, the tag's shape and its colour
 */
export function tagFor(
  name: string,
): Readonly<{ initial: string; shape: TagShape; tone: TagTone }> {
  const letters = [...name.trim()];
  const sum = letters.reduce(
    (hash, letter) => (hash * 31 + letter.codePointAt(0)!) >>> 0,
    7,
  );
  return {
    initial: (letters[0] ?? "").toUpperCase(),
    shape: TAG_SHAPES[sum % TAG_SHAPES.length],
    tone: TAG_TONES[Math.floor(sum / TAG_SHAPES.length) % TAG_TONES.length],
  };
}
