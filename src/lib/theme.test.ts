/// <reference types="bun" />
// TypeScript 7 doesn't auto-load @types packages, so the Bun test types are referenced here.
import { describe, expect, test } from "bun:test";
import { resolveTheme, THEME_INIT_SCRIPT, THEME_STORAGE_KEY } from "@/lib/theme";

describe("resolveTheme", () => {
  test("a saved choice wins over the system setting", () => {
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  test("with nothing saved, it follows the system setting", () => {
    expect(resolveTheme(null, true)).toBe("dark");
    expect(resolveTheme(null, false)).toBe("light");
  });

  test("an unknown saved value is ignored", () => {
    expect(resolveTheme("purple", true)).toBe("dark");
    expect(resolveTheme("", false)).toBe("light");
  });
});

/** Runs the real <head> script against fake browser globals and reports if it chose dark. */
function runInitScript(stored: string | null, systemPrefersDark: boolean): boolean | "no-change" {
  const g = globalThis as Record<string, unknown>;
  const original = { localStorage: g.localStorage, matchMedia: g.matchMedia, document: g.document };
  let result: boolean | "no-change" = "no-change";

  g.localStorage = { getItem: (key: string) => (key === THEME_STORAGE_KEY ? stored : null) };
  g.matchMedia = () => ({ matches: systemPrefersDark });
  g.document = { documentElement: { classList: { toggle: (_name: string, on: boolean) => (result = on) } } };

  try {
    new Function(THEME_INIT_SCRIPT)();
  } finally {
    Object.assign(g, original);
  }
  return result;
}

describe("THEME_INIT_SCRIPT", () => {
  test("agrees with resolveTheme for every combination", () => {
    for (const stored of [null, "light", "dark", "purple"]) {
      for (const prefersDark of [true, false]) {
        const expected = resolveTheme(stored, prefersDark) === "dark";
        expect(runInitScript(stored, prefersDark)).toBe(expected);
      }
    }
  });

  test("does not throw when storage is blocked", () => {
    const g = globalThis as Record<string, unknown>;
    const original = g.localStorage;
    g.localStorage = {
      getItem: () => {
        throw new Error("blocked");
      },
    };
    try {
      expect(() => new Function(THEME_INIT_SCRIPT)()).not.toThrow();
    } finally {
      g.localStorage = original;
    }
  });
});
