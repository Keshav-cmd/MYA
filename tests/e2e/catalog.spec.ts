import { expect, test } from "@playwright/test";
import { googleBook, searchResponse } from "../fixtures/catalog";

test("search keeps Google and Open Library results separate", async ({ page }) => {
  await page.route("**/api/catalog/search**", (route) => route.fulfill({ json: searchResponse() }));
  await page.goto("/search?q=pride");
  await expect(page.getByRole("heading", { name: "Google Books search results" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Open Library search results" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Pride and Prejudice", exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "View on Google Books" })).toHaveAttribute("href", "https://books.google.com/books?id=test-pride");
  await expect(page.getByRole("link", { name: "View on Open Library" })).toHaveAttribute("href", "https://openlibrary.org/works/OL27448W");
});

test("book details show missing-cover fallback and provenance", async ({ page }) => {
  await page.route("**/api/catalog/book/**", (route) => route.fulfill({ json: { book: googleBook } }));
  await page.goto(`/book/${googleBook.id}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Pride and Prejudice");
  await expect(page.getByRole("img", { name: "Cover unavailable for Pride and Prejudice" })).toBeVisible();
  await page.getByText("Catalog sources & field provenance").click();
  await expect(page.getByRole("link", { name: "Google Books · volume test-pride" })).toBeVisible();
  await expect(page.getByText("Title: Google Books", { exact: true })).toBeVisible();
});

test("empty search results do not invent books", async ({ page }) => {
  await page.route("**/api/catalog/search**", (route) => route.fulfill({ json: searchResponse({ google: [], openLibrary: [] }) }));
  await page.goto("/search?q=unmatched");
  await expect(page.getByRole("heading", { name: "No books found just yet." })).toBeVisible();
  await expect(page.locator(".book-card")).toHaveCount(0);
});

test("catalog errors are accessible and retryable", async ({ page }) => {
  await page.route("**/api/catalog/search**", (route) => route.fulfill({ status: 503, json: { error: { code: "unavailable", message: "Unavailable" } } }));
  await page.goto("/search?q=fiction");
  await expect(page.getByRole("main").getByRole("alert")).toContainText("The catalog needs a moment.");
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
});

test("genre navigation opens a real search route", async ({ page }) => {
  await page.route("**/api/catalog/search**", (route) => route.fulfill({ json: searchResponse({ query: "Fiction", genre: "fiction", google: [], openLibrary: [] }) }));
  await page.goto("/discover");
  await expect(page.getByRole("contentinfo")).toContainText("Founder & CEO: Keshav Jha");
  await expect(page.getByRole("contentinfo").getByRole("link", { name: "MYA on Instagram: @mya.library" })).toHaveAttribute("href", "https://www.instagram.com/mya.library/");
  await page.getByRole("link", { name: "Explore Fiction" }).click();
  await expect(page).toHaveURL(/\/search\?genre=fiction/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Fiction books");
});

test("invalid catalog requests are rejected without provider calls", async ({ request }) => {
  const search = await request.get("/api/catalog/search?q=ab");
  expect(search.status()).toBe(400);
  const book = await request.get("/api/catalog/book/not-a-valid-id");
  expect(book.status()).toBe(404);
});
