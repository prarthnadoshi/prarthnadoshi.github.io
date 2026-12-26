import { lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useLocation } from "wouter";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Smooth } from "@/components/motion/Smooth";
import { Toaster } from "@/components/ui/toaster";
import { useAnalytics } from "@/hooks/use-analytics";
import { useEvenText } from "@/hooks/use-even-text";
import { ApartContext } from "@/app/apart-context";
import { usePrefs } from "@/app/providers";
import { scrollToId } from "@/lib/nav";

/**
 * Title, description and robots tag for the current path, from the same function the server uses. The first page's
 * HTML already has them, so the code (and the content it reads) loads only once somebody moves to another page.
 */
async function applyPageInfo(path: string) {
  const { pageInfo } = await import("@shared/page-meta");
  if (window.location.pathname !== path) return;
  const info = pageInfo(path);
  document.title = info.title;
  document.querySelector('meta[name="description"]')?.setAttribute("content", info.description);
  const robots = document.querySelector('meta[name="robots"]');
  if (info.noindex && !robots) {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.append(meta);
  } else if (!info.noindex) robots?.remove();
}

const CommandPalette = lazy(() => import("@/components/layout/CommandPalette"));
const loadApart = () => import("@/components/apart/Apart");
const Apart = lazy(loadApart);

export function Layout({ children, bare = false }: { children: ReactNode; bare?: boolean }) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  // The palette's code loads the first time it opens, and stays mounted after that.
  const [paletteUsed, setPaletteUsed] = useState(false);
  const openPalette = (open: boolean) => {
    if (open) setPaletteUsed(true);
    setPaletteOpen(open);
  };
  // "How AI sees this page", loaded and kept the same way.
  const [apart, setApart] = useState(false);
  const [apartUsed, setApartUsed] = useState(false);
  const apartControl = useMemo(
    () => ({
      open: () => {
        setApartUsed(true);
        setApart(true);
      },
      warm: () => void loadApart(),
    }),
    [],
  );
  // Its code comes in a free moment after the page has opened, so that it answers the first click at once.
  useEffect(() => {
    if (bare) return;
    const later = setTimeout(apartControl.warm, 2500);
    return () => clearTimeout(later);
  }, [bare, apartControl]);
  const { theme, toggleTheme } = usePrefs();
  const [location] = useLocation();
  const first = useRef(true);
  useAnalytics();
  useEvenText(location);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteUsed(true);
        setPaletteOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Where the browser has WebMCP, an agent in it gets the same actions the panel shows.
  useEffect(() => {
    if (bare || !("toolManager" in window || "modelContext" in document)) return;
    let withdraw = () => {};
    let left = false;
    void import("@/lib/site-tools").then(({ offerTools }) => {
      if (!left) withdraw = offerTools((to) => to !== theme && toggleTheme());
    });
    return () => {
      left = true;
      withdraw();
    };
  }, [bare, theme, toggleTheme]);

  // After a route change: update the head, then go to the hash target if there is one, or move focus to the main
  // region so screen readers announce the new page. The first page only needs its hash target.
  useEffect(() => {
    const isFirst = first.current;
    first.current = false;
    if (!isFirst) void applyPageInfo(location);
    const id = window.location.hash.slice(1);
    if (id) {
      // A lazy page may not have rendered its target yet, nor opened its tab, so try for about half a second.
      let tries = 0;
      let frame = 0;
      const tick = () => {
        // Another page opens at its section; only the page that is already there moves to it.
        if (!(isFirst ? scrollToId(id) : scrollToId(id, false)) && tries++ < 30) frame = requestAnimationFrame(tick);
      };
      tick();
      return () => cancelAnimationFrame(frame);
    }
    if (!isFirst) document.getElementById("main")?.focus({ preventScroll: true });
  }, [location]);

  if (bare) return <>{children}</>;

  return (
    <ApartContext.Provider value={apartControl}>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      {/* One element holds the whole page, so that it can be tilted as one sheet (components/apart). */}
      <div id="page" className="page">
        <Header onOpenPalette={() => openPalette(true)} />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <Footer />
      </div>
      {paletteUsed && (
        <Suspense fallback={null}>
          <CommandPalette open={paletteOpen} onOpenChange={openPalette} onSeePage={apartControl.open} />
        </Suspense>
      )}
      {apartUsed && (
        <Suspense fallback={null}>
          <Apart open={apart} onOpenChange={setApart} />
        </Suspense>
      )}
      <Toaster />
      <Smooth paused={apart || paletteOpen} />
    </ApartContext.Provider>
  );
}
