"use client";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { flushSync } from "react-dom";
import { useIsDark } from "@/hooks/useIsDark";

export default function ThemeToggle() {
  const { setTheme } = useTheme();
  const isDark = useIsDark();
  // Where supported, the new theme spreads out from the button like spilled ink.
  const swap = (event: React.MouseEvent<HTMLButtonElement>) => {
    const next = isDark ? "light" : "dark";
    const quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (quiet || !document.startViewTransition) return setTheme(next);
    const box = event.currentTarget.getBoundingClientRect();
    document.documentElement.style.setProperty("--ink-x", box.left + box.width / 2 + "px");
    document.documentElement.style.setProperty("--ink-y", box.top + box.height / 2 + "px");
    document.startViewTransition(() => flushSync(() => setTheme(next)));
  };
  return <button className="theme-toggle" data-sfx onClick={swap} aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}>{isDark ? <Sun size={17} /> : <Moon size={17} />}</button>;
}
