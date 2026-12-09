import { afterEach, describe, expect, it, vi } from "vitest";

const latest = vi.hoisted(() => vi.fn());
vi.mock("@/composition/container", () => ({ latestCapturedMail: latest }));

import { GET } from "./route";

const request = (query = "to=a%40b.c") =>
  new Request(`http://localhost/api/test/mail?${query}`);

afterEach(() => {
  vi.unstubAllEnvs();
  latest.mockReset();
});

describe("GET /api/test/mail", () => {
  it.each(["resend", "console", ""])(
    "is 404 when MAIL_DRIVER is %j",
    async (driver) => {
      vi.stubEnv("MAIL_DRIVER", driver);

      const response = await GET(request());

      expect(response.status).toBe(404);
      expect(latest).not.toHaveBeenCalled();
    },
  );

  it("returns the latest mail in capture mode", async () => {
    vi.stubEnv("MAIL_DRIVER", "capture");
    const mail = { subject: "S", html: "h", text: "t", links: ["https://x.t"] };
    latest.mockResolvedValue(mail);

    const response = await GET(request());

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(mail);
  });

  it("is 404 when nothing was captured or ?to is missing", async () => {
    vi.stubEnv("MAIL_DRIVER", "capture");
    latest.mockResolvedValue(null);

    expect((await GET(request())).status).toBe(404);
    expect((await GET(request(""))).status).toBe(404);
  });
});
