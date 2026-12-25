/**
 * Which animated visuals on a page move: only the ones on screen, and of those the few nearest to the middle of the
 * window (two on a wide screen, one on a narrow one), so that a list of projects never moves all at once.
 */
export interface Stage {
  el: Element;
  /** `chosen`: may it move. `seen`: is it on screen at all. */
  run: (chosen: boolean, seen: boolean) => void;
}

const all = new Set<Stage>();
const seen = new Set<Stage>();
let queued = 0;
let watch: IntersectionObserver | undefined;

function choose() {
  queued = 0;
  const most = window.innerWidth >= 1024 ? 2 : 1;
  const middle = window.innerHeight / 2;
  const far = new Map([...seen].map((s) => {
    const { top, bottom } = s.el.getBoundingClientRect();
    return [s, Math.abs((top + bottom) / 2 - middle)];
  }));
  const order = [...seen].sort((a, b) => far.get(a)! - far.get(b)!);
  for (const s of all) s.run(order.indexOf(s) > -1 && order.indexOf(s) < most, seen.has(s));
}
const soon = () => (queued ||= requestAnimationFrame(choose));

/** Adds a visual. Returns how to take it out again. */
export function enter(stage: Stage) {
  if (!watch) {
    watch = new IntersectionObserver(
      (changes) => {
        for (const c of changes) {
          const s = [...all].find((x) => x.el === c.target);
          if (!s) continue;
          // A visual taller than the window can never show half of itself, so filling half the window counts too.
          if (c.isIntersecting && (c.intersectionRatio >= 0.5 || c.intersectionRect.height > window.innerHeight * 0.5)) seen.add(s);
          else if (!c.isIntersecting || c.intersectionRatio < 0.3) seen.delete(s);
        }
        soon();
      },
      { threshold: [0, 0.3, 0.5, 0.75] },
    );
    window.addEventListener("scroll", soon, { passive: true });
  }
  all.add(stage);
  watch.observe(stage.el);
  return () => {
    all.delete(stage);
    seen.delete(stage);
    watch!.unobserve(stage.el);
    soon();
  };
}
