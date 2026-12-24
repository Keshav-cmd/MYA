import { expect, test } from "@playwright/test";

const headline = "There’s a book out there for you. Let’s find it.";

test("homepage renders the brand and does not invent book data", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(headline);
  const instagram = page.getByRole("main").getByRole("link", { name: "MYA on Instagram: @mya.library" });
  await expect(instagram).toBeVisible();
  await expect(instagram).toHaveAttribute("href", "https://www.instagram.com/mya.library/");
  await expect(instagram).toHaveAttribute("target", "_blank");
  await expect(instagram).toHaveAttribute("rel", "noopener noreferrer");
  await expect(page.getByRole("contentinfo")).toContainText("Founder & CEO: Keshav Jha");
  const footerInstagram = page.getByRole("contentinfo").getByRole("link", { name: "MYA on Instagram: @mya.library" });
  await expect(footerInstagram).toHaveAttribute("href", "https://www.instagram.com/mya.library/");
  await expect(footerInstagram).toHaveText("@mya.library");
  await expect(page.getByRole("heading", { name: "A shelf for every side of you." })).toBeVisible();
  await expect(page.getByRole("link", { name: "Explore Fiction" })).toBeVisible();
  await expect(page.locator(".book-card")).toHaveCount(0);
});

test("example queries populate the search and navigate to the catalog", async ({ page }) => {
  await page.route("**/api/catalog/search**", (route) => route.fulfill({ json: { query: "A novel that feels like a rainy evening", genre: null, page: 1, pageSize: 10, google: [], openLibrary: [], providers: { google_books: "ok", open_library: "ok" }, hasMore: false } }));
  await page.goto("/");
  await page.getByRole("button", { name: "A novel that feels like a rainy evening" }).click();
  await expect(page.getByRole("searchbox")).toHaveValue("A novel that feels like a rainy evening");
  await page.getByRole("button", { name: "Search books" }).click();
  await expect(page).toHaveURL(/\/search\?q=A%20novel/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("A novel that feels like a rainy evening");
});

test("empty search shows an accessible error", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Search books" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("at least 3 characters");
  await expect(page.getByRole("searchbox")).toHaveAttribute("aria-invalid", "true");
});

test("mobile menu and page fit the viewport", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) {
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toBeVisible();
    await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "How it works" }).click();
    await expect(page.getByRole("navigation", { name: "Mobile navigation" })).toHaveCount(0);
  }
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(fits).toBe(true);
});

test("health endpoint reports Phase 2", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.ok()).toBe(true);
  await expect(response.json()).resolves.toEqual({ status: "ok", service: "mya", phase: 2 });
});
