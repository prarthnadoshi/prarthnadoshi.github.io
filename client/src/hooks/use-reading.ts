import { useEffect, useState, type RefObject } from "react";

/**
 * Which of a container's marked children ("data-read") is being read: the last one that begins above a line a little over
 * the middle of the window. Null until the first one gets there. The visual beside the text follows it.
 */
export function useReading(ref: RefObject<Element>, /** Changes when the marked children do. */ version = "", /** Where the marked children hold marked ones of their own. */ marked = "[data-read]") {
  const [reading, setReading] = useState<number | null>(null);
  useEffect(() => {
    setReading(null);
    const above = new Set<Element>();
    const watch = new IntersectionObserver(
      (seen) => {
        for (const s of seen) {
          if (s.isIntersecting) above.add(s.target);
          else above.delete(s.target);
        }
        setReading(above.size ? above.size - 1 : null);
      },
      // Everything over the line counts, however far up, so a jump past several of them is noticed too.
      { rootMargin: "99999px 0px -56% 0px" },
    );
    ref.current!.querySelectorAll(marked).forEach((part) => watch.observe(part));
    return () => watch.disconnect();
  }, [ref, version, marked]);
  return reading;
}
