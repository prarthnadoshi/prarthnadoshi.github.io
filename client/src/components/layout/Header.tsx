import { useEffect, useRef, useState } from "react";
import { Menu, Moon, Search, Sun, X } from "lucide-react";
import { useLocation } from "wouter";
import type { TextLink } from "@shared/content/model";
import { menu, overview } from "@shared/content/menu";
import { person } from "@shared/content/person";
import { usePrefs } from "@/app/providers";
import { iconButtonClass } from "@/components/ui/button";
import { AppLink } from "@/lib/nav";
import { cn } from "@/lib/utils";

/** The entry a page belongs to: the pages of projects sit under Work, and those of positions under the Dossier. */
const isCurrent = (href: string, path: string) => path === href || ((href === "/work" || href === "/blogs") && path.startsWith(`${href}/`)) || (href === "/dossier" && path.startsWith("/experience/"));

/** A plain bar, and clear while it stands over the studio (components/studio). */
export function Header({ onOpenPalette }: { onOpenPalette: () => void }) {
  const { theme, toggleTheme } = usePrefs();
  const [open, setOpen] = useState(false);
  const [swings, setSwings] = useState(false);
  const pointed = useRef(false);
  const [location] = useLocation();

  useEffect(() => setOpen(false), [location]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const entry = ({ href, label }: TextLink) => (
    <li key={href}>
      <AppLink href={href} aria-current={isCurrent(href, location) ? "page" : undefined} className="nav-link inline-flex min-h-[2.75rem] items-center rounded-md text-[1.0625rem] font-medium xl:text-[1.125rem]">
        {label}
      </AppLink>
    </li>
  );
  const row = ({ href, label }: TextLink) => (
    <li key={href} className="border-b border-rule last:border-0">
      <AppLink href={href} aria-current={isCurrent(href, location) ? "page" : undefined} className="block py-3.5 text-lg font-medium aria-[current=page]:text-accent" onClick={() => setOpen(false)}>
        {label}
      </AppLink>
    </li>
  );

  return (
    <header className="site-chrome site-header" data-open={open || undefined}>
      <div className="mx-auto flex min-h-[--header] max-w-page items-center gap-3 px-5 md:px-8">
        <AppLink
          href="/"
          className="home-link mr-auto flex min-w-0 items-center gap-2.5 rounded-md lg:gap-3.5 lg:whitespace-nowrap"
          onPointerEnter={() => {
            pointed.current = true;
            setSwings(true);
          }}
          onPointerLeave={() => {
            pointed.current = false;
          }}
        >
          {/* It swings while the pointer is there and comes to rest upright. */}
          <span className="initials max-[374px]:hidden" data-swings={swings || undefined} onAnimationIteration={() => !pointed.current && setSwings(false)} aria-hidden="true">
            PD
          </span>
          <span className="home-name">
            <span className="block font-serif text-[1.5rem] font-semibold leading-[1.1] tracking-[-0.01em] max-[389px]:text-[1.1875rem] lg:text-[1.875rem]">{person.name}</span>
            <span className="mt-1 block text-small leading-[1.2] opacity-75 max-[359px]:text-[0.875rem]">{person.headline}</span>
          </span>
          <span className="sr-only">Home</span>
        </AppLink>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center">
            {entry(overview)}
            {menu.map(entry)}
          </ul>
        </nav>

        <div className="-mr-2 flex items-center">
          <button type="button" onClick={onOpenPalette} className={iconButtonClass} aria-keyshortcuts="Control+K Meta+K" aria-label="Search the site" title="Search the site (Ctrl K)">
            <Search className="h-5 w-5" aria-hidden="true" />
          </button>
          <button type="button" onClick={toggleTheme} className={iconButtonClass} aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"} title={theme === "dark" ? "Light theme" : "Dark theme"}>
            {/* Both icons render and the theme class picks one, so the prerendered page shows the right one. */}
            <Moon className="h-5 w-5 dark:hidden" aria-hidden="true" />
            <Sun className="hidden h-5 w-5 dark:block" aria-hidden="true" />
          </button>
          <button type="button" className={cn(iconButtonClass, "lg:hidden")} onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"}>
            {open ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Over the page and not in its flow, so closing it does not move what a link has just scrolled to. */}
      <nav id="mobile-nav" aria-label="Main" hidden={!open} className="absolute inset-x-0 top-full max-h-[calc(100dvh-var(--header))] overflow-y-auto border-y border-rule bg-paper lg:hidden" data-scrolls="">
        <ul className="px-5 pb-2">
          {row(overview)}
          {menu.map(row)}
        </ul>
      </nav>
    </header>
  );
}
