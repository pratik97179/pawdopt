import { describe, expect, it } from "vitest";
import { petProfile } from "../../../../tests/support/petProfile";
import { dailyCare, petPage } from "./profileCopy";

describe("profile copy", () => {
  it("says the kind and age in one line, and how long the pet has waited", () => {
    const page = petPage(petProfile(), [], false);
    expect(page.kind).toBe("Golden retriever, 6 years");
    expect(page.waiting).toBe("94 days waiting");
  });

  it("leaves out the wait for a recent listing", () => {
    expect(petPage(petProfile({ waitingDays: 3 }), [], false).waiting).toBeNull();
  });

  it("says so when compatibility is untested", () => {
    const { homeLife } = petPage(petProfile(), [], false);
    expect(homeLife.map((fact) => fact.title)).toContain("Unsure with cats");
  });

  it("closes the sign once the pet is reserved, except for its owner", () => {
    const pet = petProfile({ status: "reserved" });
    expect(petPage(pet, [], false).sign).toEqual({ label: "Reserved", href: null });
    expect(petPage(pet, [], true).sign.href).toBe("/my-pets");
  });

  it("puts short and missing play into words", () => {
    const play = (exerciseHours: number) => dailyCare(petProfile({ exerciseHours }))[0]!.title;
    expect([play(0), play(0.5), play(1)]).toEqual(["Little", "30 min", "1 hour"]);
  });
});
