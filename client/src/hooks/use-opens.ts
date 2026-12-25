import { useEffect, useState, type RefObject } from "react";

/**
 * Whether a drawing is open. It starts open, so the page reads the same without scripts; in the browser a drawing
 * below the fold closes before anyone sees it and opens, once, when enough of it scrolls into view.
 */
export function useOpens(ref: RefObject<Element>, { eager = false, ratio = 0.3 }: { eager?: boolean; ratio?: number } = {}) {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || eager) return;
    let first = true;
    const watch = new IntersectionObserver(
      ([seen]) => {
        if (first && !seen.isIntersecting && seen.boundingClientRect.top > 0) setOpen(false);
        first = false;
        // A drawing taller than the window can never show 30% of itself at once, so filling the window counts too.
        if (seen.isIntersecting && (seen.intersectionRatio >= ratio || seen.intersectionRect.height > window.innerHeight * 0.6)) {
          setOpen(true);
          watch.disconnect();
        }
      },
      { threshold: [0, 0.1, 0.2, ratio] },
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, [ref, eager, ratio]);
  return open;
}
