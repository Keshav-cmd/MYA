export const themes = [
  { id: "warm-editorial", name: "Warm Editorial", short: "Warm", icon: "sun", description: "Paper, ink, and a little warmth.", detail: "Default in light mode", swatches: ["#FAF8F5", "#D95D39", "#5B7B6F", "#1E1E1E"] },
  { id: "midnight-ink", name: "Midnight Ink", short: "Midnight", icon: "moon", description: "Quiet contrast for late-night reads.", detail: "Default in dark mode", swatches: ["#0F1117", "#F59E0B", "#8B5CF6", "#EAE6DF"] },
  { id: "modernist-cafe", name: "Modernist Café", short: "Café", icon: "coffee", description: "Bright, playful, and a little social.", detail: "A little more personality", swatches: ["#FFFFFF", "#2563EB", "#FACC15", "#111111"] },
] as const;

export type ThemeName = (typeof themes)[number]["id"];
export type ThemePreference = ThemeName | "system";

export const themeStorageKey = "mya-theme";
export const themeChangeEvent = "mya-theme-change";

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === "system" || themes.some((theme) => theme.id === value);
}

export function resolveTheme(preference: ThemePreference, dark: boolean): ThemeName {
  return preference === "system" ? (dark ? "midnight-ink" : "warm-editorial") : preference;
}

export const themeBootstrapScript = `(()=>{var k=${JSON.stringify(themeStorageKey)},ids=${JSON.stringify(themes.map((theme) => theme.id))},p="system";try{var v=localStorage.getItem(k);if(v&&ids.indexOf(v)>-1)p=v;}catch(e){}var d=false;try{d=window.matchMedia("(prefers-color-scheme: dark)").matches;}catch(e){}document.documentElement.dataset.themePreference=p;document.documentElement.dataset.theme=p==="system"?(d?"midnight-ink":"warm-editorial"):p;})();`;
