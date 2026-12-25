/**
 * On a plain visit the browser first lays out only what fits the window: sections further down are skipped by a rule
 * in index.css while <html> has data-opening (set in index.html). That more than halves the time to the first picture.
 * Afterwards the skipped sections take their real height one by one, each in a free moment, so that the opening
 * animation is not held up and links to a section find it where it is.
 */
/** Every section at its real height, now. */
export const endOpening = () => document.documentElement.removeAttribute("data-opening");

export function showRest() {
  const opening = () => document.documentElement.hasAttribute("data-opening");
  if (!opening()) return;
  const free: (f: () => void) => void = "requestIdleCallback" in window ? (f) => requestIdleCallback(f, { timeout: 300 }) : (f) => setTimeout(f, 40);
  const all = [...document.querySelectorAll<HTMLElement>("main section ~ section")];
  const waiting = [...all];
  const next = () => {
    const section = opening() && waiting.shift();
    if (section) {
      section.style.contentVisibility = "visible";
      return free(next);
    }
    endOpening();
    for (const s of all) s.style.contentVisibility = "";
  };
  free(next);
}
