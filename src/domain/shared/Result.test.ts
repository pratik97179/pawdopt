import { describe, expect, it } from "vitest";
import { DOMAIN_ERROR_CODES, domainError } from "./DomainError";
import { err, ok } from "./Result";

describe("Result", () => {
  it("carries the value on success", () => {
    expect(ok(3)).toEqual({ ok: true, value: 3 });
  });

  it.each(DOMAIN_ERROR_CODES)("carries a %s error on failure", (code) => {
    const error = domainError(code, "Something went wrong");

    expect(err(error)).toEqual({ ok: false, error });
    expect(error).not.toHaveProperty("fieldErrors");
  });

  it("keeps field errors when given", () => {
    const error = domainError("VALIDATION", "Check the form", {
      name: "Add a name",
    });

    expect(error.fieldErrors).toEqual({ name: "Add a name" });
  });
});
