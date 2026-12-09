import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { signInAs } from "./fixtures/auth";

test("a guest sees how many pets fit the default home", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Find a pet that fits your home" }),
  ).toBeVisible();
  const count = page.getByRole("status").filter({ hasText: "fit your home" });
  await expect(count).toContainText(/^\d+\s*pets? fits? your home/);
  await expect(count).toContainText("within 10 km of Indiranagar");
  expect(Number((await count.innerText()).match(/^\d+/)?.[0])).toBeGreaterThan(
    0,
  );

  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")),
  ).toEqual([]);
  expect(errors).toEqual([]);
});

test("a signed-in adopter is greeted by first name", async ({ page }) => {
  await signInAs(page, "adopter");

  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      name: /^Good (morning|afternoon|evening), \S+$/,
    }),
  ).toBeVisible();
});
