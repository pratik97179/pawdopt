import { afterAll, beforeAll, expect, it } from "vitest";
import { createTestDb } from "../../../tests/support/db";
import { CaptureMailer } from "./CaptureMailer";

const db = createTestDb();
const mailer = new CaptureMailer(db);
const to = `capture-${Date.now()}@test.pawdopt.dev`;

beforeAll(async () => {
  await mailer.send({
    to: to.toUpperCase(),
    subject: "First",
    html: '<a href="https://x.test/one">one</a>',
    text: "one",
  });
  await mailer.send({
    to,
    subject: "Second",
    html: '<a href="https://x.test/two?a=1&amp;b=2">two</a>',
    text: "two",
  });
});

afterAll(() => db.$client.end());

it("returns the latest mail with its links, matching case-insensitively", async () => {
  const mail = await mailer.latestTo(to.toUpperCase());

  expect(mail?.subject).toBe("Second");
  expect(mail?.links).toEqual(["https://x.test/two?a=1&b=2"]);
});

it("returns null when nothing was sent to the address", async () => {
  expect(await mailer.latestTo("nobody@test.pawdopt.dev")).toBeNull();
});
