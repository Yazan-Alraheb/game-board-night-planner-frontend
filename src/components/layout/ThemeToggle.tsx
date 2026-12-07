"use client";

import { Moon, Sun } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { currentTheme, setTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

/**
 * Light/dark switch. The page's theme is only known in the browser (the <head> script sets
 * it before first paint), so the icon is picked with CSS instead of React state. That
 * avoids a hydration mismatch.
 */
function ThemeToggle() {
  return (
    <button
      type="button"
      aria-label="Toggle dark mode"
      title="Toggle dark mode"
      onClick={() => setTheme(currentTheme() === "dark" ? "light" : "dark")}
      className={cn(buttonVariants({ variant: "ghost", size: "icon-lg" }), "text-muted-foreground")}
    >
      <Moon aria-hidden="true" className="dark:hidden" />
      <Sun aria-hidden="true" className="hidden dark:block" />
    </button>
  );
}

export default ThemeToggle;
