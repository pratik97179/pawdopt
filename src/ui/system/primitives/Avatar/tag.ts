import { tagStickers } from "../Sticker/names";

/**
 * The look of someone's name tag, always the same for the same name.
 * @param name display name
 * @returns the initial written on it and the blank tag it is written on
 */
export function tagFor(
  name: string,
): Readonly<{ initial: string; sticker: (typeof tagStickers)[number] }> {
  const letters = [...name.trim()];
  const sum = letters.reduce(
    (hash, letter) => (hash * 31 + letter.codePointAt(0)!) >>> 0,
    7,
  );
  return {
    initial: (letters[0] ?? "").toUpperCase(),
    sticker: tagStickers[sum % tagStickers.length],
  };
}
