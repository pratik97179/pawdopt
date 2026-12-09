import { describe, expect, it } from "vitest";
import { InMemoryUserRepository } from "../../../../tests/support/InMemoryUserRepository";
import type { Actor } from "../../Actor";
import { chooseRole } from "./ChooseRole";

const actor: Actor = { userId: "u1", role: null };
const repo = () =>
  new InMemoryUserRepository([{ id: "u1", name: null, role: null }]);

describe("chooseRole", () => {
  it("sets role and trimmed name once", async () => {
    const users = repo();
    const result = await chooseRole(users, actor, {
      role: "adopter",
      name: "  Asha Rao ",
    });
    expect(result).toEqual({ ok: true, value: "adopter" });
    expect(await users.findById("u1")).toEqual({
      id: "u1",
      name: "Asha Rao",
      role: "adopter",
    });
  });

  it("returns CONFLICT with the copy when the role is already set", async () => {
    const users = repo();
    await chooseRole(users, actor, { role: "adopter", name: "Asha" });
    const second = await chooseRole(users, actor, {
      role: "shelter_staff",
      name: "Other",
    });
    expect(second).toEqual({
      ok: false,
      error: { code: "CONFLICT", message: "Your role is already set." },
    });
    expect(await users.findById("u1")).toMatchObject({
      role: "adopter",
      name: "Asha",
    });
  });

  it("rejects a guest", async () => {
    const result = await chooseRole(repo(), null, {
      role: "adopter",
      name: "Asha",
    });
    expect(result).toMatchObject({
      ok: false,
      error: { code: "UNAUTHENTICATED" },
    });
  });

  it.each(["admin", "", "owner"])("rejects the role %j", async (role) => {
    const result = await chooseRole(repo(), actor, { role, name: "Asha" });
    expect(result).toMatchObject({
      ok: false,
      error: { code: "VALIDATION", fieldErrors: { role: expect.any(String) } },
    });
  });

  it.each(["", "   ", "x".repeat(81)])("rejects the name %j", async (name) => {
    const result = await chooseRole(repo(), actor, { role: "adopter", name });
    expect(result).toMatchObject({
      ok: false,
      error: { code: "VALIDATION", fieldErrors: { name: expect.any(String) } },
    });
  });

  it("returns NOT_FOUND for an unknown user", async () => {
    const result = await chooseRole(new InMemoryUserRepository(), actor, {
      role: "adopter",
      name: "Asha",
    });
    expect(result).toMatchObject({ ok: false, error: { code: "NOT_FOUND" } });
  });
});
