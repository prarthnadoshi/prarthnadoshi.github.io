import { useEffect } from "react";
import { useLocation } from "wouter";
import { analyticsEnabled, trackEvent, trackPageView } from "@/lib/analytics";

// Page views and scroll depth (25, 50, 75, 90, 100 percent). The scroll handler is
// throttled with requestAnimationFrame, as in the original site.
export function useAnalytics() {
  const [location] = useLocation();

  useEffect(() => {
    trackPageView(location);
  }, [location]);

  useEffect(() => {
    if (!analyticsEnabled) return;
    const thresholds = [25, 50, 75, 90, 100];
    const seen = new Set<number>();
    let ticking = false;
    const measure = () => {
      ticking = false;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      const pct = Math.round((window.scrollY / max) * 100);
      for (const t of thresholds) {
        if (pct >= t && !seen.has(t)) {
          seen.add(t);
          trackEvent("scroll", "engagement", `${t}%`, t);
        }
      }
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(measure);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [location]);
}
