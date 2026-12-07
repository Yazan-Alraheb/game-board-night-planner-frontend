export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "gamenight-theme";

/** The saved choice wins. With none saved, follow the operating system setting. */
export function resolveTheme(stored: string | null, systemPrefersDark: boolean): Theme {
  if (stored === "light" || stored === "dark") return stored;
  return systemPrefersDark ? "dark" : "light";
}

/**
 * Runs inside <head> before the page paints, so someone using dark mode never sees a
 * white flash on load. It does the same thing as resolveTheme (a test keeps them in sync).
 */
export const THEME_INIT_SCRIPT = `try{var s=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});var d=s==="dark"||(s!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}`;

export function currentTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

/** Switches the page to the theme and remembers the choice for next time. */
export function setTheme(theme: Theme): void {
  document.documentElement.classList.toggle("dark", theme === "dark");
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage can be blocked (private browsing). The theme still changes, it just won't persist.
  }
}
