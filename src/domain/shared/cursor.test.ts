import { describe, expect, it } from "vitest";
import { comparePositions, decodeCursor, encodeCursor } from "./cursor";

describe("cursor", () => {
  it("round-trips a position", () => {
    const position = { key: -42.5, id: "abc" };
    expect(decodeCursor(encodeCursor(position))).toEqual(position);
  });

  it("is opaque base64url", () => {
    expect(encodeCursor({ key: 1, id: "x" })).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it.each([
    "",
    "not-a-cursor",
    Buffer.from("{}").toString("base64url"),
    Buffer.from('["a","b"]').toString("base64url"),
    Buffer.from("[1,2]").toString("base64url"),
    Buffer.from('[null,"x"]').toString("base64url"),
  ])("rejects malformed cursor %j", (cursor) => {
    expect(decodeCursor(cursor)).toBeNull();
  });

  it("orders by key then id", () => {
    const sorted = [
      { key: 2, id: "a" },
      { key: 1, id: "z" },
      { key: 1, id: "b" },
    ].sort(comparePositions);
    expect(sorted.map((p) => `${p.key}${p.id}`)).toEqual(["1b", "1z", "2a"]);
  });
});
