import { expect, test } from "@playwright/test";

test("the test mail route answers 404 for an address with no mail", async ({
  request,
}) => {
  const response = await request.get(
    "/api/test/mail?to=nobody%40test.pawdopt.dev",
  );

  expect(response.status()).toBe(404);
});
