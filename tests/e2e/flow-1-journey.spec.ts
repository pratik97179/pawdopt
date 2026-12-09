import { expect, test, type Page } from "@playwright/test";
import { latestMailLink } from "../support/mail";

const freshEmail = (project: string) =>
  `journey-${project}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@test.pawdopt.dev`;

async function requestLinkFromGate(page: Page, email: string, gated: string) {
  await page.goto(gated);
  await expect(page).toHaveURL(
    new RegExp(`/sign-in\\?next=${encodeURIComponent(gated)}$`),
  );
  await page.getByLabel("Email").fill(email);
  await page.getByRole("button", { name: "Email me a sign-in link" }).click();
  await expect(
    page.getByRole("heading", { name: "Check your inbox" }),
  ).toBeVisible();
  await page.goto(await latestMailLink(page.request, email));
}

async function chooseRole(page: Page, role: RegExp, name: string) {
  await page.getByLabel("Your name").fill(name);
  await page.getByRole("radio", { name: role }).click();
  await page.getByRole("button", { name: "Continue" }).click();
}

async function signOut(page: Page, project: string) {
  if (project === "mobile") {
    await page.goto("/settings");
    await page.getByRole("button", { name: "Sign out" }).click();
  } else {
    await page.getByRole("button", { name: "Account menu" }).click();
    await page.getByRole("menuitem", { name: "Sign out" }).click();
  }
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
}

test("guest signs in from a gated link, picks adopter, returns to next and signs out", async ({
  page,
}, testInfo) => {
  const project = testInfo.project.name;
  await requestLinkFromGate(page, freshEmail(project), "/shortlist");
  await expect(page).toHaveURL(/\/welcome\?next=%2Fshortlist$/);

  await chooseRole(page, /I want to adopt/, "Maya Rao");
  await expect(page).toHaveURL(/\/shortlist$/);

  await signOut(page, project);
  await page.goto("/shortlist");
  await expect(page).toHaveURL(/\/sign-in\?next=%2Fshortlist$/);
});

test("guest signs in, picks shelter and lands on /shelter/register, then signs out", async ({
  page,
}, testInfo) => {
  const project = testInfo.project.name;
  await requestLinkFromGate(page, freshEmail(project), "/shelter/pets");
  await expect(page).toHaveURL(/\/welcome\?next=%2Fshelter%2Fpets$/);

  await chooseRole(page, /I work at a shelter/, "Ravi Menon");
  await expect(page).toHaveURL(/\/shelter\/register$/);
  await expect(
    page.getByRole("heading", { name: "Register your shelter" }),
  ).toBeVisible();

  await page.goto("/");
  await signOut(page, project);
  await expect(page).toHaveURL("/");
});
