import { describe, expect, it, vi } from "vitest";
import type { Mailer } from "@/application/ports/Mailer";
import { err, ok } from "@/domain/shared/Result";
import { sendSignInLink, SIGN_IN_SUBJECT } from "./signInEmail";

const link = "http://localhost:3000/api/auth/callback/resend?token=abc";

describe("sendSignInLink", () => {
  it("sends the link with the fixed subject", async () => {
    const send = vi.fn().mockResolvedValue(ok({ id: "1" }));
    const mailer: Mailer = { send };

    await sendSignInLink(() => mailer)({ identifier: "a@b.co", url: link });

    const message = send.mock.calls[0][0];
    expect(message.to).toBe("a@b.co");
    expect(message.subject).toBe(SIGN_IN_SUBJECT);
    expect(message.html).toContain("token=abc");
    expect(message.text).toContain(link);
  });

  it("throws when the mailer fails", async () => {
    const mailer: Mailer = {
      send: vi
        .fn()
        .mockResolvedValue(err({ code: "CONFLICT", message: "down" })),
    };

    await expect(
      sendSignInLink(() => mailer)({ identifier: "a@b.co", url: link }),
    ).rejects.toThrow("down");
  });
});
