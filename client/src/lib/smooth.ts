import type Lenis from "lenis";

/**
 * The smooth scrolling of the page, where a mouse wheel moves it and motion is on (components/motion/Smooth.tsx). Null
 * everywhere else, where the browser scrolls by itself.
 */
let running: Lenis | null = null;
export const setSmooth = (lenis: Lenis | null) => void (running = lenis);
export const smooth = () => running;

/** The height that the sticky header takes, plus a little air. */
const CLEAR = 96;

/** Scrolls to an element, or to the top without one. */
export function glideTo(el: Element | null, animated: boolean) {
  if (running) return running.scrollTo(el ? (el as HTMLElement) : 0, { offset: el ? -CLEAR : 0, immediate: !animated, force: true });
  const behavior = animated ? "smooth" : "auto";
  if (el) el.scrollIntoView({ behavior, block: "start" });
  else window.scrollTo({ top: 0, behavior });
}
