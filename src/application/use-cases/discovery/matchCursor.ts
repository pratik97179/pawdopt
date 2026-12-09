export type MatchPosition = Readonly<{
  score: number;
  waitingDays: number;
  id: string;
}>;

/** Encodes a sort position as an opaque cursor. */
export function encodeCursor(position: MatchPosition): string {
  return Buffer.from(
    JSON.stringify([position.score, position.waitingDays, position.id]),
  ).toString("base64url");
}

/**
 * Decodes a cursor made by encodeCursor.
 * @param cursor opaque cursor from a previous page
 * @returns the position, or null when the cursor is malformed
 */
export function decodeCursor(cursor: string): MatchPosition | null {
  try {
    const [score, waitingDays, id] = JSON.parse(
      Buffer.from(cursor, "base64url").toString("utf8"),
    );
    if (
      typeof score !== "number" ||
      typeof waitingDays !== "number" ||
      typeof id !== "string"
    ) {
      return null;
    }
    return { score, waitingDays, id };
  } catch {
    return null;
  }
}

/** Orders by score descending, then waiting days descending, then id. */
export function comparePositions(a: MatchPosition, b: MatchPosition): number {
  return (
    b.score - a.score ||
    b.waitingDays - a.waitingDays ||
    a.id.localeCompare(b.id)
  );
}
