import { expect, test } from "@playwright/test";

const studio = "/themes";

async function selectTheme(page: import("@playwright/test").Page, name: string) {
  await page.locator(".studio-selector").getByRole("button", { name, exact: false }).click();
}

test("system follows device light and dark without a manual preference", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "warm-editorial");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(250, 248, 245)");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "midnight-ink");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(15, 17, 23)");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("There’s a book");
});

test("global switcher persists a choice across navigation and reload", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  await page.getByRole("button", { name: "Change theme" }).click();
  const menu = page.locator("#header-theme-menu");
  await expect(menu).toBeVisible();
  await menu.getByRole("button", { name: "Modernist Café", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "modernist-cafe");
  await expect.poll(() => page.evaluate(() => localStorage.getItem("mya-theme"))).toBe("modernist-cafe");
  await page.getByRole("button", { name: "Change theme" }).click();
  await page.getByRole("link", { name: "Explore the theme studio" }).click();
  await expect(page).toHaveURL(/\/themes$/);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "modernist-cafe");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "modernist-cafe");
  await page.locator(".studio-selector").getByRole("button", { name: "Use device setting" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "warm-editorial");
  await expect.poll(() => page.evaluate(() => localStorage.getItem("mya-theme"))).toBeNull();
});

test("all themes apply their semantic tokens and fonts to shared components", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto(studio);
  const cases = [
    { name: "Warm Editorial", id: "warm-editorial", background: "rgb(250, 248, 245)", primary: "rgb(217, 93, 57)", ai: "rgb(91, 123, 111)", font: "Fraunces Variable", border: "1px" },
    { name: "Midnight Ink", id: "midnight-ink", background: "rgb(15, 17, 23)", primary: "rgb(245, 158, 11)", ai: "rgb(139, 92, 246)", font: "Plus Jakarta Sans Variable", border: "1px" },
    { name: "Modernist Café", id: "modernist-cafe", background: "rgb(255, 255, 255)", primary: "rgb(37, 99, 235)", ai: "rgb(250, 204, 21)", font: "Fredoka Variable", border: "2px" },
  ];
  for (const item of cases) {
    await selectTheme(page, item.name);
    await expect(page.locator("html")).toHaveAttribute("data-theme", item.id);
    await expect(page.locator("body")).toHaveCSS("background-color", item.background);
    await expect(page.locator(".search-submit")).toHaveCount(0);
    await expect(page.locator(".mock-window").first()).toHaveCSS("border-top-width", item.border);
    const tokens = await page.evaluate(() => { const style = getComputedStyle(document.documentElement); return { primary: style.getPropertyValue("--accent-primary").trim(), ai: style.getPropertyValue("--accent-ai").trim(), heading: style.getPropertyValue("--font-heading").trim() }; });
    expect(tokens.primary.toUpperCase()).toBe(item.id === "warm-editorial" ? "#D95D39" : item.id === "midnight-ink" ? "#F59E0B" : "#2563EB");
    expect(tokens.ai.toUpperCase()).toBe(item.id === "warm-editorial" ? "#5B7B6F" : item.id === "midnight-ink" ? "#8B5CF6" : "#FACC15");
    expect(tokens.heading).toContain(item.font);
    const heading = await page.getByRole("heading", { level: 1 }).evaluate((node) => getComputedStyle(node).fontFamily);
    expect(heading).toContain(item.font);
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate((font) => document.fonts.check(`16px "${font}"`), item.font)).toBe(true);
  }
  await expect(page.getByRole("article", { name: "Warm Editorial cover preview" })).toHaveCSS("background-color", "rgb(250, 248, 245)");
  await expect(page.getByRole("article", { name: "Midnight Ink cover preview" })).toHaveCSS("background-color", "rgb(15, 17, 23)");
  await expect(page.getByRole("article", { name: "Modernist Café cover preview" })).toHaveCSS("background-color", "rgb(255, 255, 255)");
});

test("mockups are labeled and local interactions never imply live features", async ({ page }) => {
  await page.goto(studio);
  await expect(page.getByText("Design previews only.", { exact: true })).toBeVisible();
  await expect(page.getByText("MOCKUP · NOT LIVE", { exact: true })).toHaveCount(3);
  await expect(page.getByRole("heading", { name: "AI Book Discovery Feed" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Personal Library / Bookshelf" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Book Detail & Reader Discussion" })).toBeVisible();
  await page.getByRole("group", { name: "Sample discovery moods" }).getByRole("button", { name: "Make room for ideas" }).click();
  await expect(page.locator("#ai-discovery .mock-book-card").first()).toContainText("The Creative Act");
  await page.getByRole("group", { name: "Sample shelf filters" }).getByRole("button", { name: /^Reading/ }).click();
  await expect(page.locator("#bookshelf .mock-book-card")).toHaveCount(1);
  await expect(page.locator("#bookshelf .mock-book-card")).toContainText("The Midnight Library");
  await page.getByRole("group", { name: "Sample shelf filters" }).getByRole("button", { name: /^All books/ }).click();
  await expect(page.locator("#bookshelf .mock-book-card")).toHaveCount(3);
  await expect(page.getByRole("button", { name: "Save to shelf · not live" })).toBeDisabled();
  await expect(page.getByRole("button", { name: "Post comment · not live" })).toBeDisabled();
  await expect(page.locator("#cover-stress-test .cover-test-card")).toHaveCount(6);
  await expect(page.locator("#cover-stress-test .mock-cover-stage")).toHaveCount(6);
  await expect(page.locator("#cover-stress-test .cover-test-card").first()).toHaveAttribute("href", "https://openlibrary.org/isbn/9780525559474");
});

test("header switcher is keyboard accessible and the studio fits the viewport", async ({ page }) => {
  await page.goto(studio);
  const trigger = page.getByRole("button", { name: "Change theme" });
  await trigger.click();
  const menu = page.locator("#header-theme-menu");
  await expect(menu).toBeVisible();
  const box = await menu.boundingBox();
  const viewport = page.viewportSize();
  expect(box).not.toBeNull();
  expect(viewport).not.toBeNull();
  if (box && viewport) { expect(box.x).toBeGreaterThanOrEqual(0); expect(box.x + box.width).toBeLessThanOrEqual(viewport.width); }
  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await expect(trigger).toBeFocused();
  for (const name of ["Warm Editorial", "Midnight Ink", "Modernist Café"]) {
    await selectTheme(page, name);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
});
