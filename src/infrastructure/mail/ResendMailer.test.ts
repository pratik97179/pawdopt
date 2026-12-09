import { beforeEach, describe, expect, it, vi } from "vitest";

const sendMock = vi.hoisted(() => vi.fn());
vi.mock("resend", () => ({
  Resend: class {
    emails = { send: sendMock };
  },
}));

import { ResendMailer } from "./ResendMailer";

const message = { to: "a@b.c", subject: "S", html: "<p>h</p>", text: "t" };

describe("ResendMailer", () => {
  beforeEach(() => {
    sendMock.mockReset();
  });

  it("sends from the configured sender and returns the id", async () => {
    sendMock.mockResolvedValue({ data: { id: "abc" }, error: null });

    const result = await new ResendMailer("key", "Pawdopt <p@x.dev>").send(
      message,
    );

    expect(result).toEqual({ ok: true, value: { id: "abc" } });
    expect(sendMock).toHaveBeenCalledWith({
      from: "Pawdopt <p@x.dev>",
      ...message,
    });
  });

  it("fails when Resend reports an error", async () => {
    sendMock.mockResolvedValue({ data: null, error: { message: "nope" } });

    const result = await new ResendMailer("key", "p@x.dev").send(message);

    expect(result.ok).toBe(false);
  });

  it("fails when the request throws", async () => {
    sendMock.mockRejectedValue(new Error("network"));

    const result = await new ResendMailer("key", "p@x.dev").send(message);

    expect(result.ok).toBe(false);
  });
});
