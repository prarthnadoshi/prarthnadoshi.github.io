/**
 * Whether things may move. The script in index.html sets data-motion on <html> before the first paint, from the
 * visitor's choice or, without one, from the system setting. CSS and scripts both read it, and an action in the
 * search changes it (components/layout/CommandPalette.tsx).
 */
export const motionAllowed = () => document.documentElement.dataset.motion !== "off";

type Transition = { finished: Promise<unknown> };
type Start = (change: () => void) => Transition;

/** Runs a change inside a view transition where the browser has them and motion is on, and plainly everywhere else. */
export function withTransition(change: () => void, name?: string) {
  const start = (document as Document & { startViewTransition?: Start }).startViewTransition;
  // While "How AI sees this page" is open, the page is moving already (components/apart).
  if (!start || !motionAllowed() || document.getElementById("page")?.dataset.apart) {
    change();
    return;
  }
  const { classList } = document.documentElement;
  if (name) classList.add(name);
  start
    .call(document, change)
    .finished.catch(() => {})
    .finally(() => name && classList.remove(name));
}
