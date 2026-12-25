import type { Config } from "tailwindcss";

const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: ["class"],
  content: ["./client/index.html", "./client/src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: token("c-paper"),
        sheet: token("c-sheet"),
        bench: token("c-bench"),
        ink: token("c-ink"),
        quiet: token("c-quiet"),
        rule: token("c-rule"),
        focus: token("c-focus"),
        danger: token("c-danger"),
        accent: { DEFAULT: token("c-accent"), soft: token("c-accent-soft"), on: token("c-on-accent") },
        // The screen of a live model or a project visual, the same in both themes.
        screen: { DEFAULT: token("c-screen"), panel: token("c-screen-panel"), line: token("c-screen-line"), ink: token("c-screen-ink"), quiet: token("c-screen-quiet") },
        trace: { 1: token("t-1"), 2: token("t-2"), 3: token("t-3"), 4: token("t-4"), warm: token("t-warm"), alert: token("t-alert") },
      },
      fontFamily: {
        sans: ['"Site Sans"', '"Site Sans Fallback"', "system-ui", "sans-serif"],
        serif: ['"Site Serif"', '"Site Serif Fallback"', "Georgia", "serif"],
        mono: ["ui-monospace", "Cascadia Mono", "Consolas", "monospace"],
      },
      fontSize: {
        display: ["max(clamp(2.25rem, 10.8vw, 2.625rem), min(4.7vw, 4.75rem))", { lineHeight: "1.06", letterSpacing: "-0.018em" }],
        h1: ["clamp(2.375rem, 4.2vw, 3.875rem)", { lineHeight: "1.08", letterSpacing: "-0.017em" }],
        h2: ["clamp(2rem, 3.2vw, 2.875rem)", { lineHeight: "1.13", letterSpacing: "-0.014em" }],
        // Between a section and its rows: a field of work, a research question, a chapter.
        title: ["clamp(1.625rem, 2.4vw, 2.1875rem)", { lineHeight: "1.18", letterSpacing: "-0.012em" }],
        h3: ["clamp(1.3125rem, 1.7vw, 1.5rem)", { lineHeight: "1.3", letterSpacing: "-0.01em" }],
        lead: ["clamp(1.1875rem, 1.5vw, 1.375rem)", { lineHeight: "1.55" }],
        small: ["0.9375rem", { lineHeight: "1.5" }],
        reading: ["clamp(2rem, 3.4vw, 3rem)", { lineHeight: "1.05", letterSpacing: "-0.02em" }],
      },
      // The page takes half of the space that a wide window has left beside a column of 1320 px, up to 1800 px.
      maxWidth: { page: "min(50vw + 43.25rem, 112.5rem)" },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
