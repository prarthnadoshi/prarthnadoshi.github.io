import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(SplitText);

/**
 * Brings a heading up line by line, from behind the edge of each line, when it scrolls into view. Until then it is
 * transparent, which screen readers and the browser's own search ignore. Afterwards it is plain text again, so it wraps
 * like any other when the window changes. A heading that is in the window from the start, or above it, stays as it is.
 * The browser reports where it stands: measuring here would make it lay out the whole page. Returns how to stop.
 */
export function riseWhenSeen(el: HTMLElement) {
  let split: SplitText | undefined;
  let waiting = false;
  const plain = () => {
    split?.revert();
    split = undefined;
    el.style.opacity = "";
  };
  const watch = new IntersectionObserver(
    ([seen]) => {
      if (!waiting) {
        const at = seen.boundingClientRect;
        // One in a section that the browser has skipped so far has no height yet.
        if (at.height > 0 && at.top < window.innerHeight) return watch.disconnect();
        waiting = true;
        el.style.opacity = "0";
        return;
      }
      if (!seen.isIntersecting) return;
      watch.disconnect();
      split = SplitText.create(el, { type: "lines", mask: "lines", linesClass: "line" });
      el.style.opacity = "";
      gsap.fromTo(split.lines, { yPercent: 112 }, { yPercent: 0, duration: 0.95, ease: "power4.out", stagger: 0.09, onComplete: plain });
    },
    { rootMargin: "0px 0px -9% 0px" },
  );
  watch.observe(el);
  return () => {
    watch.disconnect();
    if (split) gsap.killTweensOf(split.lines);
    plain();
  };
}
