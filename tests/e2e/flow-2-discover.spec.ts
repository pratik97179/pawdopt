import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { signInAs } from "./fixtures/auth";
import { mockMapbox } from "./fixtures/mapbox";

const seriousViolations = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations.filter((v) =>
    ["serious", "critical"].includes(v.impact ?? ""),
  );
};

const word = (page: Page, label: string) =>
  page.getByRole("button", { name: new RegExp(`^${label}:`) });

const choose = async (page: Page, label: string, option: string) => {
  await word(page, label).click();
  const list = page.getByRole("listbox", { name: label });
  await list.getByRole("option", { name: option }).click();
  await expect(list).toBeHidden();
};

test("a guest who shares no location sees how many pets fit across the city", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Find a pet that fits your home" }),
  ).toBeVisible();
  const count = page.getByRole("status").filter({ hasText: "fit your home" });
  await expect(count).toContainText(/^\d+\s*pets? fits? your home/);
  await expect(count).toContainText("across Bengaluru");
  await expect(
    page.getByRole("button", { name: "Location: Select a location" }),
  ).toBeVisible();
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

  await expect(word(page, "Home")).toHaveText("a flat");
  await choose(page, "Household", "another dog");
  await choose(page, "Time away", "most of the day");
  await choose(page, "Home", "a house with a garden");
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

  await expect(word(page, "Household")).toHaveText("another dog");
  await expect(word(page, "Time away")).toHaveText("most of the day");
  await expect(word(page, "Home")).toHaveText("a house with a garden");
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
  await choose(page, "Household", "a cat");
  await expect(word(page, "Household")).toHaveText("a cat");
  await page.waitForLoadState("networkidle");

  const other = await browser.newContext({ baseURL });
  await other.addCookies(await page.context().cookies());
  const second = await other.newPage();
  await second.goto("/");

  await expect(word(second, "Household")).toHaveText("a cat");
  await other.close();
  await choose(page, "Household", "just adults");
});

test("a visitor who shares their location sees pets near their named area", async ({
  page,
}) => {
  await mockMapbox(page);
  await page.context().grantPermissions(["geolocation"]);
  await page.context().setGeolocation({ latitude: 12.9675, longitude: 77.6389 });

  await page.goto("/");

  await expect(
    page.getByRole("button", { name: "Location: Indiranagar" }),
  ).toBeVisible();
  const count = page.getByRole("status").filter({ hasText: "fit your home" });
  await expect(count).toContainText("within 10 km");
});

test("searching an area, picking it and setting the radius updates the count and is remembered", async ({
  page,
}) => {
  await mockMapbox(page);
  await page.goto("/");
  const count = page.getByRole("status").filter({ hasText: "fit your home" });
  const pill = page.getByRole("button", { name: /^Location:/ });
  await expect(pill).toHaveAccessibleName("Location: Select a location");

  await pill.click();
  const card = page.getByRole("dialog", { name: "Your location" });
  const search = card.getByRole("combobox", { name: "Search an area" });
  await expect(search).toBeFocused();
  await expect(card).toContainText("show the pets living around it");
  await expect(card.getByRole("slider")).toHaveCount(0);

  await search.fill("kora");
  await expect(card.getByRole("option")).toHaveText(["Koramangala"]);
  await search.fill("zzz");
  await expect(card).toContainText("No place called “zzz”.");
  await search.fill("kora");
  await search.press("Enter");

  await expect(card.getByRole("option")).toHaveCount(0);
  await expect(card.getByLabel("Chosen area: Koramangala")).toBeVisible();
  const slider = card.getByRole("slider", { name: "Distance" });
  await expect(slider).toHaveAttribute("aria-valuenow", "10");
  await expect(count).toContainText("within 10 km");
  expect(await seriousViolations(page)).toEqual([]);

  await slider.press("PageUp");
  await expect(slider).toHaveAttribute("aria-valuenow", "15");
  await expect(count).toContainText("within 15 km");
  await expect(card).toContainText("Showing pets within 15 km of Koramangala");

  await search.press("Escape");
  await expect(card).toBeHidden();
  await expect(pill).toBeFocused();
  await expect(pill).toHaveAccessibleName("Location: Koramangala");
  await expect(
    page.getByRole("group", { name: "Pets that fit" }),
  ).not.toHaveAttribute("aria-busy", "true");
  await expect(page.getByRole("link", { name: "See them all" })).toHaveAttribute(
    "href",
    /near=Koramangala&lat=12\.935192&lng=77\.62448&radius=15/,
  );
  await page.waitForLoadState("networkidle");

  await page.reload();
  await expect(count).toContainText("within 15 km");
  await expect(pill).toHaveAccessibleName("Location: Koramangala");

  await pill.click();
  await card.getByRole("slider").press("Home");
  await expect(count).toContainText("in Koramangala");
  await expect(card).toContainText("Showing pets in Koramangala only.");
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
  await first.hover();
  await expect(first.getByRole("list", { name: "Why it fits" })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Meet / })).toHaveAttribute(
    "href",
    /^\/pets\/.+/,
  );
  await expect(first).not.toContainText("·");

  // Contrast is only meaningful once the hover reveal has finished fading in.
  await page.waitForFunction(() =>
    document.getAnimations().every((a) => a.playState !== "running"),
  );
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
  const done = page.getByText("You've seen everyone who fits");
  for (let i = 0; i < 60 && !(await done.isVisible()); i++) {
    if (await pass.isEnabled().catch(() => false)) await pass.click();
    await page.waitForTimeout(300);
  }

  await expect(page.getByText("You've seen everyone who fits")).toBeVisible({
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
  await choose(page, "Household", "another dog");
  await choose(page, "Time away", "most of the day");
  await mockMapbox(page);
  await page.getByRole("button", { name: /^Location:/ }).click();
  const card = page.getByRole("dialog", { name: "Your location" });
  await card.getByRole("combobox").fill("malles");
  await expect(card.getByRole("option")).toHaveText(["Malleshwaram"]);
  await card.getByRole("combobox").press("Enter");
  const slider = card.getByRole("slider", { name: "Distance" });
  await slider.press("Home");
  await slider.press("PageUp");
  await expect(slider).toHaveAttribute("aria-valuenow", "5");
  await card.getByRole("combobox").press("Escape");
  await expect(card).toBeHidden();

  await expect(
    page.getByRole("heading", { name: "No pets fit all of that yet" }),
  ).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")),
  ).toEqual([]);

  await page.getByRole("button", { name: "Widen to 10 km" }).click();

  await expect(topCard(page)).toBeVisible();
  const count = page.getByRole("status").filter({ hasText: "fit your home" });
  await expect(count).toContainText("within 10 km");
  await expect(
    page.getByRole("button", { name: "Location: Malleshwaram" }),
  ).toBeVisible();
});

test("the whole Discover screen fits the viewport and links to every pet that fits", async ({
  page,
}) => {
  await page.goto("/");

  await expect(
    page.getByRole("group", { name: "Pets that fit" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollHeight <= window.innerHeight,
    ),
  ).toBe(true);
  await expect(
    page.getByRole("link", { name: "See them all" }),
  ).toHaveAttribute(
    "href",
    /^\/pets\?home=flat&household=adults&away=few_hours/,
  );
});
