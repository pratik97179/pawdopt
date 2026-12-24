import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { signInWithEmail } from "./fixtures/auth";

const freshEmail = (project: string) =>
  `welcome-${project}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@test.pawdopt.dev`;

test("a new user gives a name on /welcome and lands on next", async ({
  page,
}, testInfo) => {
  await signInWithEmail(page, freshEmail(testInfo.project.name), "/shortlist");
  await expect(page).toHaveURL(/\/welcome\?next=%2Fshortlist$/);

  await expect(page.getByLabel("I foster pets")).not.toBeChecked();
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")),
  ).toEqual([]);

  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Enter your name.")).toBeVisible();
  await page.getByLabel("Your name").fill("Maya Rao");
  await page.getByLabel("I foster pets").check();
  await page.getByRole("button", { name: "Continue" }).click();

  await expect(page).toHaveURL(/\/shortlist$/);
  await page.goto("/welcome");
  await expect(page).toHaveURL(/\/$/);
});

test("a guest is sent to sign-in with next", async ({ page }) => {
  await page.goto("/shortlist");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fshortlist$/);
});
