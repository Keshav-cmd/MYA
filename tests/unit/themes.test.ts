import { describe, expect, it } from "vitest";
import { isThemePreference, resolveTheme, themeBootstrapScript, themeStorageKey, themes } from "../../src/config/themes";
import { bookSource, coverUrl, themeBooks } from "../../src/config/theme-books";

describe("theme design system", () => {
  it("defines all three coordinated themes and their exact swatches", () => {
    expect(themes.map((theme) => theme.id)).toEqual(["warm-editorial", "midnight-ink", "modernist-cafe"]);
    expect(themes.map((theme) => theme.swatches)).toEqual([
      ["#FAF8F5", "#D95D39", "#5B7B6F", "#1E1E1E"],
      ["#0F1117", "#F59E0B", "#8B5CF6", "#EAE6DF"],
      ["#FFFFFF", "#2563EB", "#FACC15", "#111111"],
    ]);
  });

  it("follows device light/dark preference unless a manual theme is selected", () => {
    expect(resolveTheme("system", false)).toBe("warm-editorial");
    expect(resolveTheme("system", true)).toBe("midnight-ink");
    expect(resolveTheme("modernist-cafe", true)).toBe("modernist-cafe");
    expect(resolveTheme("warm-editorial", true)).toBe("warm-editorial");
    expect(resolveTheme("midnight-ink", false)).toBe("midnight-ink");
  });

  it("validates saved preferences and keeps the startup script in sync", () => {
    expect(isThemePreference("system")).toBe(true);
    expect(isThemePreference("midnight-ink")).toBe(true);
    expect(isThemePreference("unknown")).toBe(false);
    expect(isThemePreference(null)).toBe(false);
    expect(themeBootstrapScript).toContain(themeStorageKey);
    for (const theme of themes) expect(themeBootstrapScript).toContain(theme.id);
  });

  it("uses real, distinct cover fixtures and direct Open Library URLs", () => {
    expect(themeBooks).toHaveLength(6);
    expect(new Set(themeBooks.map((book) => book.isbn)).size).toBe(6);
    expect(new Set(themeBooks.map((book) => book.tone))).toEqual(new Set(["Dark", "Minimalist", "Bright"]));
    expect(coverUrl("9780525559474")).toBe("https://covers.openlibrary.org/b/isbn/9780525559474-M.jpg?default=false");
    expect(bookSource("9780525559474")).toBe("https://openlibrary.org/isbn/9780525559474");
  });
});
