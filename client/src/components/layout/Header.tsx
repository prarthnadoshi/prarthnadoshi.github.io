import { useEffect, useState } from "react";
import { Menu, Moon, ScanEye, Search, Sun, X } from "lucide-react";
import { useLocation } from "wouter";
import { apartWords } from "@shared/content/apart-words";
import { person } from "@shared/content/person";
import { useApart } from "@/app/apart-context";
import { usePrefs } from "@/app/providers";
import { iconButtonClass } from "@/components/ui/button";
import { AppLink } from "@/lib/nav";
import { cn } from "@/lib/utils";

export const mainNav = [
  { href: "/work/rea", label: "REA" },
  { href: "/work", label: "Projects" },
  { href: "/#experience", label: "Experience" },
  { href: "/lab", label: "Lab" },
  { href: "/research", label: "Research" },
  { href: "/about", label: "About" },
  { href: "/resume", label: "Résumé" },
];

/** The nav entry a page belongs to: REA has its own, the other project pages sit under Projects, role pages under Experience. */
const isCurrent = (href: string, path: string) =>
  path === href || (href === "/work" && path.startsWith("/work/") && path !== "/work/rea") || (href === "/#experience" && path.startsWith("/experience/"));

/** A plain bar, and clear while it stands over the studio (components/studio). */
export function Header({ onOpenPalette }: { onOpenPalette: () => void }) {
  const { theme, toggleTheme } = usePrefs();
  const apart = useApart();
  const [open, setOpen] = useState(false);
  const [location] = useLocation();

  useEffect(() => setOpen(false), [location]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="site-chrome site-header" data-open={open || undefined}>
      <div className="mx-auto flex h-16 max-w-page items-center gap-3 px-5 md:px-8">
        <AppLink href="/" className="-ml-1 mr-auto flex min-h-[2.75rem] items-center whitespace-nowrap rounded-md px-1 font-serif text-[1.4375rem] font-medium tracking-[-0.01em] max-[359px]:text-[1.25rem]" aria-label={`${person.name}, home`}>
          {person.name}
        </AppLink>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center">
            {mainNav.map((item) => (
              <li key={item.href}>
                <AppLink
                  href={item.href}
                  aria-current={isCurrent(item.href, location) ? "page" : undefined}
                  className="nav-link inline-flex min-h-[2.75rem] items-center rounded-md px-2.5 text-[1rem] font-medium xl:px-3"
                >
                  {item.label}
                </AppLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="-mr-2 flex items-center">
          <button type="button" onClick={apart.open} onPointerEnter={apart.warm} onFocus={apart.warm} className={cn(iconButtonClass, "header-see w-auto min-w-[2.75rem] gap-2 px-3 text-[1rem] font-medium mr-1.5 max-sm:hidden")} aria-haspopup="dialog" title={apartWords.open}>
            <ScanEye className="h-5 w-5" aria-hidden="true" />
            <span className="whitespace-nowrap max-xl:sr-only">{apartWords.open}</span>
          </button>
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
      <nav id="mobile-nav" aria-label="Main" hidden={!open} className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-y border-rule bg-paper lg:hidden" data-scrolls="">
        <ul className="px-5 py-2">
          {mainNav.map((item) => (
            <li key={item.href} className="border-b border-rule last:border-0">
              <AppLink href={item.href} aria-current={isCurrent(item.href, location) ? "page" : undefined} className="block py-3.5 text-lg font-medium aria-[current=page]:text-accent" onClick={() => setOpen(false)}>
                {item.label}
              </AppLink>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="flex w-full items-center gap-3 border-t border-rule px-5 py-4 text-left text-lg font-medium text-accent sm:hidden"
          onClick={() => {
            setOpen(false);
            apart.open();
          }}
        >
          <ScanEye className="h-5 w-5" aria-hidden="true" />
          {apartWords.open}
        </button>
      </nav>
    </header>
  );
}
