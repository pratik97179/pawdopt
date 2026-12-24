import { describe, expect, it } from "vitest";
import { InMemoryUserRepository } from "../../../../tests/support/InMemoryUserRepository";
import type { Actor } from "../../Actor";
import { completeWelcome } from "./CompleteWelcome";

const actor: Actor = { userId: "u1", role: null };
const repo = () =>
  new InMemoryUserRepository([
    { id: "u1", name: null, role: null, isFoster: false },
  ]);

describe("completeWelcome", () => {
  it("makes the user a member with a trimmed name and foster tag", async () => {
    const users = repo();
    const result = await completeWelcome(users, actor, {
      name: "  Asha Rao ",
      isFoster: true,
    });
    expect(result).toEqual({ ok: true, value: undefined });
    expect(await users.findById("u1")).toEqual({
      id: "u1",
      name: "Asha Rao",
      role: "member",
      isFoster: true,
    });
  });

  it("returns CONFLICT and keeps the details when already set up", async () => {
    const users = repo();
    await completeWelcome(users, actor, { name: "Asha", isFoster: false });
    const second = await completeWelcome(users, actor, {
      name: "Other",
      isFoster: true,
    });
    expect(second).toEqual({
      ok: false,
      error: { code: "CONFLICT", message: "Your account is already set up." },
    });
    expect(await users.findById("u1")).toMatchObject({
      name: "Asha",
      isFoster: false,
    });
  });

  it("rejects a guest", async () => {
    const result = await completeWelcome(repo(), null, {
      name: "Asha",
      isFoster: false,
    });
    expect(result).toMatchObject({
      ok: false,
      error: { code: "UNAUTHENTICATED" },
    });
  });

  it.each(["", "   ", "x".repeat(81)])("rejects the name %j", async (name) => {
    const result = await completeWelcome(repo(), actor, {
      name,
      isFoster: false,
    });
    expect(result).toMatchObject({
      ok: false,
      error: { code: "VALIDATION", fieldErrors: { name: expect.any(String) } },
    });
  });

  it("returns NOT_FOUND for an unknown user", async () => {
    const result = await completeWelcome(new InMemoryUserRepository(), actor, {
      name: "Asha",
      isFoster: false,
    });
    expect(result).toMatchObject({ ok: false, error: { code: "NOT_FOUND" } });
  });
});
