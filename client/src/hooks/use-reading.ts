import { useEffect, useState, type RefObject } from "react";

/**
 * Which of a container's marked children ("data-read") is being read: the one that crosses a thin band a little above
 * the middle of the window. Null until the first one gets there. The visual beside the text follows it.
 */
export function useReading(ref: RefObject<Element>, /** Changes when the marked children do. */ version = "") {
  const [reading, setReading] = useState<number | null>(null);
  useEffect(() => {
    setReading(null);
    const parts = [...ref.current!.querySelectorAll("[data-read]")];
    const inBand = new Set<number>();
    const watch = new IntersectionObserver(
      (seen) => {
        for (const s of seen) {
          const i = parts.indexOf(s.target);
          if (s.isIntersecting) inBand.add(i);
          else inBand.delete(i);
        }
        if (inBand.size) setReading(Math.max(...inBand));
      },
      { rootMargin: "-38% 0px -56% 0px" },
    );
    parts.forEach((p) => watch.observe(p));
    return () => watch.disconnect();
  }, [ref, version]);
  return reading;
}
