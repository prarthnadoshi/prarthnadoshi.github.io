import { createContext, startTransition, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { useBrowserLayoutEffect } from "@/hooks/use-browser-layout-effect";
import { motionAllowed, withTransition } from "@/lib/motion";

type Theme = "light" | "dark";

interface Prefs {
  theme: Theme;
  toggleTheme: () => void;
  /** Whether things move. Follows the system setting until the visitor changes it in the search. */
  motion: boolean;
  setMotion: (on: boolean) => void;
}

const PrefsContext = createContext<Prefs | null>(null);

const html = () => document.documentElement;
const readTheme = (): Theme => (html().classList.contains("dark") ? "dark" : "light");

function applyTheme(theme: Theme) {
  html().classList.remove("light", "dark");
  html().classList.add(theme);
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", theme === "dark" ? "#101217" : "#FFFFFF"));
}

const stored = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // Storage can be blocked: follow the system.
  }
};
const store = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* The choice still applies for this visit. */
  }
};

/**
 * The visitor's theme and motion setting. The script in index.html puts both on <html> before the first paint, so CSS
 * never waits for React. The prerendered HTML and the first client render assume "light" and moving, which keeps
 * hydration exact; the real values are read right after.
 */
export function PrefsProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [motion, setMotionState] = useState(true);

  useBrowserLayoutEffect(() => {
    // A transition, not an urgent update: the page sits in a Suspense boundary that hydrates after this provider, and
    // an urgent context change reaching it first would make React discard the server HTML (React error 421).
    startTransition(() => {
      setTheme(readTheme());
      setMotionState(motionAllowed());
    });
  }, []);

  // Follow the system until the visitor chooses.
  useEffect(() => {
    const dark = window.matchMedia("(prefers-color-scheme: dark)");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onTheme = () => {
      if (stored("pd-theme")) return;
      const next: Theme = dark.matches ? "dark" : "light";
      applyTheme(next);
      setTheme(next);
    };
    const onMotion = () => {
      if (stored("pd-motion")) return;
      html().dataset.motion = still.matches ? "off" : "on";
      setMotionState(!still.matches);
    };
    dark.addEventListener("change", onTheme);
    still.addEventListener("change", onMotion);
    return () => {
      dark.removeEventListener("change", onTheme);
      still.removeEventListener("change", onMotion);
    };
  }, []);

  // The new colors are drawn across the page (".theme-switch" in index.css).
  const toggleTheme = useCallback(() => {
    const next: Theme = readTheme() === "dark" ? "light" : "dark";
    store("pd-theme", next);
    withTransition(() => {
      applyTheme(next);
      flushSync(() => setTheme(next));
    }, "theme-switch");
  }, []);

  const setMotion = useCallback((on: boolean) => {
    store("pd-motion", on ? "on" : "off");
    html().dataset.motion = on ? "on" : "off";
    setMotionState(on);
  }, []);

  const value = useMemo(() => ({ theme, toggleTheme, motion, setMotion }), [theme, toggleTheme, motion, setMotion]);
  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}

export function usePrefs() {
  const ctx = useContext(PrefsContext);
  if (!ctx) throw new Error("usePrefs must be used inside PrefsProvider");
  return ctx;
}
