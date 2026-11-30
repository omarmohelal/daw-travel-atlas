import { expect, test, type Page } from "@playwright/test";

/* Paths are relative to baseURL, which carries the GitHub Pages base path. */
const go = (page: Page, path: string) => page.goto(path.replace(/^\//, ""));

const HEAD = {
  en: { dawn: "Istanbul by the first ferry", afternoon: "Balat in paint and iron", dusk: "Üsküdar watches the sun go down" },
  ar: { dawn: "إسطنبول مع أول عبّارة", afternoon: "بلاط: طلاءٌ وحديد", dusk: "أُسكُدار تودّع الشمس" },
};
const HOURS = { en: ["Dawn", "Afternoon", "Dusk"], ar: ["الفجر", "العصر", "الغروب"] };

async function noSidewaysScroll(page: Page) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over, "page scrolls sideways").toBeLessThanOrEqual(0);
}

for (const locale of ["en", "ar"] as const) {
  test(`opening (${locale}): city, all three hours, Dusk, what changed, enter the route`, async ({ page }) => {
    await go(page, `/${locale}/`);
    await expect(page.locator("html")).toHaveAttribute("dir", locale === "ar" ? "rtl" : "ltr");
    const h1 = page.locator("#hero-headline");
    await expect(h1).toHaveText(HEAD[locale].dawn);
    await expect(page.locator("[data-cities] [aria-current]")).toBeVisible();

    // All three hours are on screen without scrolling.
    for (const name of HOURS[locale]) {
      const label = page.locator("[data-hour]", { hasText: name });
      await expect(label).toBeInViewport();
    }

    await page.locator("[data-hour]", { hasText: HOURS[locale][2] }).click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/istanbul/dusk/$`));
    await expect(page.locator(".theme.atlas")).toHaveAttribute("data-time", "dusk");
    await expect(h1).toHaveText(HEAD[locale].dusk);
    await expect(page.getByRole("radio", { name: HOURS[locale][2] })).toBeChecked();
    await noSidewaysScroll(page);

    await page.locator("[data-go]").click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/istanbul/dusk/route/$`));
    await expect(page.locator("h1")).toHaveText(HEAD[locale].dusk);
  });
}

test("rapid switching: the last choice wins", async ({ page }) => {
  await go(page, "/en/");
  const labels = page.locator("[data-hour]");
  for (const i of [2, 1, 2, 0, 1, 2, 0, 2]) await labels.nth(i).click({ delay: 0 });
  await expect(page).toHaveURL(/\/en\/istanbul\/dusk\/$/);
  await expect(page.locator("#hero-headline")).toHaveText(HEAD.en.dusk);
  await expect(page.locator(".dy-photo[data-on]")).toHaveCount(1);
  await expect(page.locator(".theme.atlas")).toHaveAttribute("data-time", "dusk");
});

test("city switch, back and forward", async ({ page }) => {
  await go(page, "/en/");
  await page.locator("[data-cities] a", { hasText: "Cairo" }).click();
  await expect(page).toHaveURL(/\/en\/cairo\/dawn\/$/);
  await page.locator("[data-hour]", { hasText: "Afternoon" }).click();
  await expect(page).toHaveURL(/\/en\/cairo\/afternoon\/$/);
  await expect(page.locator("#hero-headline")).toHaveText("Cairo in the afternoon shade");
  await page.goBack();
  await expect(page).toHaveURL(/\/en\/cairo\/dawn\/$/);
  await expect(page.locator("#hero-headline")).toHaveText("Cairo before the shutters go up");
  await page.goBack();
  await expect(page.locator("#hero-headline")).toHaveText(HEAD.en.dawn);
  await page.goForward();
  await expect(page).toHaveURL(/\/en\/cairo\/dawn\/$/);
});

test("keyboard: the hour control is a radio group with arrow keys and visible focus", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard check runs on desktop");
  await go(page, "/en/");
  const dawn = page.getByRole("radio", { name: "Dawn" });
  await dawn.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Afternoon" })).toBeChecked();
  await expect(page).toHaveURL(/\/en\/istanbul\/afternoon\/$/);
  const outline = await page
    .locator("[data-hour]:has(:focus-visible)")
    .evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(outline).toBe("solid");
});

test("deep link renders that edition in Arabic, right to left", async ({ page }) => {
  await go(page, "/ar/siwa/afternoon/");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("#hero-headline")).toHaveText("من معبد الوحي إلى العين");
  await expect(page.getByRole("radio", { name: "العصر" })).toBeChecked();
});

test("route: map and list share one selection, written to the address", async ({ page }) => {
  await go(page, "/en/istanbul/dawn/route/");
  await page.locator(".pin").nth(1).click();
  await expect(page.locator(".stop").nth(1)).toHaveAttribute("data-selected", "true");
  await expect(page).toHaveURL(/\?stop=galata-bridge$/);
  await expect(page.locator(".focus__name")).toHaveText("Galata Bridge");
  await expect(page.locator(".focus")).toBeInViewport();

  await page.locator(".stop__select").nth(2).click();
  await expect(page.locator(".pin").nth(2)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".focus")).toBeInViewport();

  await page.locator(".focus__step--prev").click();
  await expect(page.locator(".pin").nth(1)).toHaveAttribute("aria-pressed", "true");

  // The address opens on the same stop.
  await page.reload();
  await expect(page.locator(".pin").nth(1)).toHaveAttribute("aria-pressed", "true");
  await noSidewaysScroll(page);
});

test("fieldbook: a saved stop survives refresh and the language switch", async ({ page }) => {
  await go(page, "/en/cairo/dusk/route/");
  const save = page.locator(".stop").first().locator(".save");
  await save.click();
  await expect(save).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(page.locator(".stop").first().locator(".save")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".masthead .count")).toHaveText("1");

  await go(page, "/ar/fieldbook/");
  await expect(page.locator(".saved")).toHaveCount(1);
  // Visible means seen: a scroll reveal once left saved stops at zero opacity, which a plain visibility check misses.
  await expect(page.locator(".saved")).toHaveCSS("opacity", "1");
  await page.locator(".saved .link-arrow").click();
  await expect(page).toHaveURL(/\/ar\/cairo\/dusk\/route\/\?stop=/);
  await expect(page.locator(".stop").first()).toHaveAttribute("data-selected", "true");
});

test("reduced motion: choosing an hour still works and nothing animates", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await go(page, "/en/");
  await page.locator("[data-hour]", { hasText: "Dusk" }).click();
  await expect(page.locator("#hero-headline")).toHaveText(HEAD.en.dusk);
  const ms = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--slow").trim());
  expect(parseFloat(ms)).toBeLessThan(1);
  await ctx.close();
});

for (const width of [360, 390, 768, 1024, 1440]) {
  test(`no sideways scroll at ${width}px`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    const page = await ctx.newPage();
    for (const path of ["/en/", "/ar/", "/en/siwa/dusk/route/", "/ar/cairo/afternoon/route/", "/ar/fieldbook/", "/en/colophon/"]) {
      await go(page, path);
      await noSidewaysScroll(page);
    }
    await ctx.close();
  });
}

test("an unknown address gets the localized not-found page", async ({ page }) => {
  const res = await go(page, "/ar/nowhere/");
  expect(res?.status()).toBe(404);
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
});
