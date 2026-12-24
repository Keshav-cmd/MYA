"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { isThemePreference, resolveTheme, themeChangeEvent, themeStorageKey, type ThemeName, type ThemePreference } from "@/config/themes";

let fallbackPreference: ThemePreference = "system";
let storageUnavailable = false;

function readPreference(): ThemePreference {
  if (storageUnavailable) return fallbackPreference;
  try {
    const value = window.localStorage.getItem(themeStorageKey);
    if (value === null) return "system";
    return isThemePreference(value) ? value : "system";
  } catch {
    return fallbackPreference;
  }
}

function readDark(): boolean {
  return typeof window.matchMedia === "function" && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function applyPreference() {
  const preference = readPreference();
  document.documentElement.dataset.themePreference = preference;
  document.documentElement.dataset.theme = resolveTheme(preference, readDark());
}

function subscribe(listener: () => void) {
  const media = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  const sync = () => { applyPreference(); listener(); };
  const storage = (event: StorageEvent) => { if (event.key === themeStorageKey || event.key === null) sync(); };
  media?.addEventListener("change", sync);
  window.addEventListener(themeChangeEvent, sync);
  window.addEventListener("storage", storage);
  applyPreference();
  return () => {
    media?.removeEventListener("change", sync);
    window.removeEventListener(themeChangeEvent, sync);
    window.removeEventListener("storage", storage);
  };
}

function setPreference(preference: ThemePreference) {
  fallbackPreference = preference;
  try {
    if (preference === "system") window.localStorage.removeItem(themeStorageKey);
    else window.localStorage.setItem(themeStorageKey, preference);
    storageUnavailable = false;
  } catch { storageUnavailable = true; /* The current tab still works when storage is unavailable. */ }
  applyPreference();
  window.dispatchEvent(new Event(themeChangeEvent));
}

const ThemeContext = createContext<{ preference: ThemePreference; theme: ThemeName; setPreference: (preference: ThemePreference) => void } | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const preference = useSyncExternalStore(subscribe, readPreference, (): ThemePreference => "system");
  const dark = useSyncExternalStore(subscribe, readDark, () => false);
  return <ThemeContext.Provider value={{ preference, theme: resolveTheme(preference, dark), setPreference }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");
  return context;
}
