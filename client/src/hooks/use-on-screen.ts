import { useEffect, useRef, useState } from "react";

/** True while any part of the element is on screen, so a moving drawing can rest where nobody sees it. */
export function useOnScreen<T extends Element>() {
  const ref = useRef<T>(null);
  const [onScreen, setOnScreen] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver((seen) => setOnScreen(seen[seen.length - 1].isIntersecting));
    watch.observe(ref.current!);
    return () => watch.disconnect();
  }, []);
  return [ref, onScreen] as const;
}
