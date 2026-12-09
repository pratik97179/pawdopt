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

test("changing the sentence updates the count and a guest's choice survives reload", async ({
  page,
}) => {
  await page.goto("/");
  const count = page.getByRole("status").filter({ hasText: "fit your home" });
  await expect(count).toBeVisible();
  const before = await count.innerText();

  await expect(page.getByLabel("Home")).toHaveValue("flat");
  await page.getByLabel("Household").selectOption("dog");
  await page.getByLabel("Time away").selectOption("most_of_day");
  await page.getByLabel("Home").selectOption("house");
  await expect(count).not.toHaveText(before, { timeout: 5000 });
  await expect
    .poll(
      async () =>
        (await page.context().cookies()).find((c) => c.name === "pd_criteria")
          ?.value,
    )
    .toContain("house");
  await page.waitForLoadState("networkidle");
  const after = (await count.innerText()).match(/^\d+/)?.[0] ?? "";

  await page.reload();

  await expect(page.getByLabel("Household")).toHaveValue("dog");
  await expect(page.getByLabel("Time away")).toHaveValue("most_of_day");
  await expect(page.getByLabel("Home")).toHaveValue("house");
  await expect(count).toContainText(new RegExp(`^${after}\\D`));
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")),
  ).toEqual([]);
});

test("an adopter's choice is restored in a fresh browser context", async ({
  page,
  browser,
  baseURL,
}) => {
  await signInAs(page, "adopter");
  await page.goto("/");
  await page.getByLabel("Household").selectOption("cat");
  await expect(page.getByLabel("Household")).toHaveValue("cat");
  await page.waitForLoadState("networkidle");

  const other = await browser.newContext({ baseURL });
  await other.addCookies(await page.context().cookies());
  const second = await other.newPage();
  await second.goto("/");

  await expect(second.getByLabel("Household")).toHaveValue("cat");
  await other.close();
  await page.getByLabel("Household").selectOption("adults");
});

test("picking another area and radius updates the count and is remembered", async ({
  page,
}) => {
  await page.goto("/");
  const count = page.getByRole("status").filter({ hasText: "fit your home" });
  await expect(count).toContainText("within 10 km of Indiranagar");

  await page.getByRole("button", { name: /^Area:/ }).click();
  const sheet = page.getByRole("dialog", { name: "Choose your area" });
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole("combobox")).toBeFocused();
  await expect(sheet.getByRole("radio", { name: "10 km" })).toBeChecked();

  await sheet.getByRole("radio", { name: "25 km" }).click();
  await expect(count).toContainText("within 25 km of Indiranagar");

  await sheet.getByRole("combobox").fill("kora");
  await expect(sheet.getByRole("option")).toHaveCount(1);
  await sheet.getByRole("combobox").press("Enter");

  await expect(sheet).toBeHidden();
  await expect(count).toContainText("within 25 km of Koramangala");
  await page.waitForLoadState("networkidle");
  await expect
    .poll(
      async () =>
        (await page.context().cookies()).find((c) => c.name === "pd_criteria")
          ?.value,
    )
    .toContain("25");

  await page.reload();
  await expect(count).toContainText("within 25 km of Koramangala");

  await page.getByRole("button", { name: /^Area:/ }).click();
  const filter = page.getByRole("combobox", { name: "Find an area" });
  await filter.press("ArrowDown");
  await filter.press("Enter");
  await expect(count).not.toContainText("Koramangala");

  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")),
  ).toEqual([]);
});

test("the deck shows the best fits with reasons and a link to meet the pet", async ({
  page,
}) => {
  await page.goto("/");

  const deck = page.getByRole("group", { name: "Pets that fit" });
  await expect(deck).toBeVisible();
  const slides = deck.getByRole("article");
  expect(await slides.count()).toBeGreaterThan(0);
  const first = deck.locator("article[data-pos='0']");
  await expect(first).toHaveAttribute("aria-roledescription", "slide");
  await expect(first).toHaveAttribute("aria-label", /^1 of \d+$/);
  await expect(first.getByRole("heading", { level: 2 })).toBeVisible();
  await expect(first.getByRole("list", { name: "Why it fits" })).toBeVisible();
  await expect(first.getByRole("link", { name: /^Meet / })).toHaveAttribute(
    "href",
    /^\/pets\/.+/,
  );
  await expect(first).not.toContainText("·");

  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")),
  ).toEqual([]);
});

const topCard = (page: import("@playwright/test").Page) =>
  page
    .getByRole("group", { name: "Pets that fit" })
    .locator("article[data-pos='0']");

async function matchCount(page: import("@playwright/test").Page) {
  const text = await page
    .getByRole("status")
    .filter({ hasText: "fit your home" })
    .innerText();
  return Number(text.match(/^\d+/)?.[0]);
}

test("a guest passes on pets by button, keyboard and swipe, and they stay hidden", async ({
  page,
}) => {
  await page.goto("/");
  const first = await topCard(page)
    .getByRole("heading", { level: 2 })
    .innerText();
  const before = await matchCount(page);

  await page.getByRole("button", { name: "Not for me" }).click();
  await expect(topCard(page).getByRole("heading", { level: 2 })).not.toHaveText(
    first,
  );
  await expect.poll(() => matchCount(page)).toBe(before - 1);
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: /^\S+, .+/ })
      .first(),
  ).toBeAttached();

  const second = await topCard(page)
    .getByRole("heading", { level: 2 })
    .innerText();
  await page.getByRole("group", { name: "Pets that fit" }).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(topCard(page).getByRole("heading", { level: 2 })).not.toHaveText(
    second,
  );

  const third = await topCard(page)
    .getByRole("heading", { level: 2 })
    .innerText();
  const box = (await topCard(page).boundingBox())!;
  const y = box.y + box.height / 3;
  await page.mouse.move(box.x + box.width * 0.8, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.5, y, { steps: 5 });
  await page.mouse.move(box.x + box.width * 0.1, y, { steps: 5 });
  await page.mouse.up();
  await expect(topCard(page).getByRole("heading", { level: 2 })).not.toHaveText(
    third,
  );

  await page.waitForLoadState("networkidle");
  await page.reload();
  const names = await page
    .getByRole("group", { name: "Pets that fit" })
    .getByRole("heading", { level: 2 })
    .allInnerTexts();
  for (const gone of [first, second, third]) expect(names).not.toContain(gone);
  await expect.poll(() => matchCount(page)).toBe(before - 3);
});

test("a short drag springs back and keeps the pet", async ({ page }) => {
  await page.goto("/");
  const name = await topCard(page)
    .getByRole("heading", { level: 2 })
    .innerText();
  const box = (await topCard(page).boundingBox())!;
  const y = box.y + box.height / 3;

  await page.mouse.move(box.x + box.width * 0.6, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.5, y, { steps: 10 });
  await page.waitForTimeout(300);
  await page.mouse.up();

  await expect(topCard(page).getByRole("heading", { level: 2 })).toHaveText(
    name,
  );
});

test("passing on everyone shows the exhausted state with a way to browse", async ({
  page,
}) => {
  await page.goto("/");
  test.setTimeout(120_000);
  const pass = page.getByRole("button", { name: "Not for me" });
  const done = page.getByText("You've seen everyone who fits.");
  for (let i = 0; i < 60 && !(await done.isVisible()); i++) {
    if (await pass.isEnabled().catch(() => false)) await pass.click();
    await page.waitForTimeout(300);
  }

  await expect(page.getByText("You've seen everyone who fits.")).toBeVisible({
    timeout: 30_000,
  });
  await expect(
    page.getByRole("link", { name: "Browse every pet" }),
  ).toHaveAttribute("href", "/pets");
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")),
  ).toEqual([]);
});

test("an adopter's passes are stored and survive a fresh session", async ({
  page,
  browser,
  baseURL,
}) => {
  await signInAs(page, "adopter");
  await page.goto("/");
  const name = await topCard(page)
    .getByRole("heading", { level: 2 })
    .innerText();
  await page.getByRole("button", { name: "Not for me" }).click();
  await expect(topCard(page).getByRole("heading", { level: 2 })).not.toHaveText(
    name,
  );
  await page.waitForLoadState("networkidle");

  const other = await browser.newContext({ baseURL });
  await other.addCookies(
    (await page.context().cookies()).filter((c) => c.name !== "pd_dismissed"),
  );
  const second = await other.newPage();
  await second.goto("/");
  const names = await second
    .getByRole("group", { name: "Pets that fit" })
    .getByRole("heading", { level: 2 })
    .allInnerTexts();
  expect(names).not.toContain(name);
  await other.close();
});

test("when nothing fits, one tap applies the loosest change that gives matches", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Household").selectOption("dog");
  await page.getByLabel("Time away").selectOption("most_of_day");
  await page.getByRole("button", { name: /^Area:/ }).click();
  const sheet = page.getByRole("dialog", { name: "Choose your area" });
  await sheet.getByRole("radio", { name: "5 km", exact: true }).click();
  await sheet.getByRole("combobox").fill("malles");
  await sheet.getByRole("combobox").press("Enter");
  await expect(sheet).toBeHidden();

  await expect(
    page.getByText(
      "No pets fit all of that yet. Try 'a few hours' or a wider area.",
    ),
  ).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")),
  ).toEqual([]);

  await page.getByRole("button", { name: "Widen to 10 km" }).click();

  await expect(topCard(page)).toBeVisible();
  const count = page.getByRole("status").filter({ hasText: "fit your home" });
  await expect(count).toContainText("within 10 km of Malleshwaram");
});

test("matches after the first four are listed as rows with a way to browse every pet", async ({
  page,
}) => {
  await page.goto("/");

  const section = page.getByRole("region", { name: "Also a good fit" });
  await expect(section).toBeVisible();
  const rows = section.getByRole("link").filter({ hasNotText: "Browse" });
  const shown = await rows.count();
  expect(shown).toBeGreaterThan(0);
  expect(shown).toBeLessThanOrEqual(4);
  await expect(rows.first()).toHaveAttribute("href", /^\/pets\/.+/);
  await expect(
    section.getByRole("link", { name: "Browse every pet" }),
  ).toHaveAttribute(
    "href",
    /^\/pets\?home=flat&household=adults&away=few_hours/,
  );

  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")),
  ).toEqual([]);
});
