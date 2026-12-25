export type CursorPosition = Readonly<{ key: number; id: string }>;

/**
 * Encodes a sort position as an opaque cursor.
 * @param position the sort key and id of the last item on a page
 * @returns a base64url string
 */
export function encodeCursor({ key, id }: CursorPosition): string {
  return Buffer.from(JSON.stringify([key, id])).toString("base64url");
}

/**
 * Decodes a cursor made by encodeCursor.
 * @param cursor opaque cursor from a previous page
 * @returns the position, or null when the cursor is malformed
 */
export function decodeCursor(cursor: string): CursorPosition | null {
  try {
    const [key, id] = JSON.parse(
      Buffer.from(cursor, "base64url").toString("utf8"),
    );
    if (typeof key !== "number" || !Number.isFinite(key)) return null;
    if (typeof id !== "string") return null;
    return { key, id };
  } catch {
    return null;
  }
}

/**
 * Orders positions by key ascending, then id ascending, so items sharing a key
 * keep one stable order across pages.
 */
export function comparePositions(a: CursorPosition, b: CursorPosition): number {
  if (a.key !== b.key) return a.key - b.key;
  if (a.id === b.id) return 0;
  return a.id < b.id ? -1 : 1;
}
