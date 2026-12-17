"use client";

import { useSyncExternalStore } from "react";

export type GerritDiffTheme =
  | "light"
  | "dark"
  | "polygerrit-light"
  | "polygerrit-dark"
  | "gwt-legacy";

export interface GerritDiffThemeOption {
  id: GerritDiffTheme;
  label: string;
  colorScheme: "light" | "dark";
  swatch: string;
}

export const GERRITDIFF_THEMES: readonly GerritDiffThemeOption[] = [
  { id: "light", label: "Light", colorScheme: "light", swatch: "#7158d9" },
  { id: "dark", label: "Dark", colorScheme: "dark", swatch: "#111114" },
  { id: "polygerrit-light", label: "PolyGerrit Light", colorScheme: "light", swatch: "#1a73e8" },
  { id: "polygerrit-dark", label: "PolyGerrit Dark", colorScheme: "dark", swatch: "#202124" },
  { id: "gwt-legacy", label: "Classic Gerrit (2.x)", colorScheme: "light", swatch: "#e5ecf9" },
];

const THEME_SET = new Set<string>(GERRITDIFF_THEMES.map((option) => option.id));
const THEME_SCHEME = new Map<GerritDiffTheme, "light" | "dark">(
  GERRITDIFF_THEMES.map((option) => [option.id, option.colorScheme]),
);

const THEME_EVENT = "gerritdiff-theme-change";
const THEME_STORAGE_KEY = "gerritdiff-theme";

export function isGerritDiffTheme(value: string | null | undefined): value is GerritDiffTheme {
  return value != null && THEME_SET.has(value);
}

export function themeColorScheme(theme: GerritDiffTheme): "light" | "dark" {
  return THEME_SCHEME.get(theme) ?? "light";
}

function storedTheme(): GerritDiffTheme | undefined {
  try {
    const theme = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isGerritDiffTheme(theme) ? theme : undefined;
  } catch {
    return undefined;
  }
}

function subscribe(listener: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key && event.key !== THEME_STORAGE_KEY) return;
    const theme = storedTheme();
    if (theme) document.documentElement.dataset.theme = theme;
    listener();
  };
  window.addEventListener(THEME_EVENT, listener);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(THEME_EVENT, listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function getSnapshot(): GerritDiffTheme {
  const theme = document.documentElement.dataset.theme;
  return isGerritDiffTheme(theme) ? theme : "light";
}

export function useGerritDiffTheme(): GerritDiffTheme {
  return useSyncExternalStore(subscribe, getSnapshot, () => "light");
}

export function setGerritDiffTheme(theme: GerritDiffTheme) {
  document.documentElement.dataset.theme = theme;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // The current page can still use the selected theme without persistence.
  }
  window.dispatchEvent(new Event(THEME_EVENT));
}
