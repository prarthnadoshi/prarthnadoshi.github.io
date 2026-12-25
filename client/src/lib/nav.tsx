import { forwardRef, useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { navigate } from "wouter/use-browser-location";
import { preloadRoute } from "@/app/routes";
import { motionAllowed, withTransition } from "./motion";
import { endOpening } from "./opening";
import { glideTo } from "./smooth";

const whenHashChanges = (tell: () => void) => {
  window.addEventListener("hashchange", tell);
  return () => window.removeEventListener("hashchange", tell);
};

/** The part of the page that the address names, without the "#". The first render over the server's HTML does not know it yet. */
export const useHash = () => useSyncExternalStore(whenHashChanges, () => window.location.hash.slice(1), () => "");

/** Names a part of this page in the address. What opens with it (useHash) is open when this returns. */
export function setHash(id: string, { replace = false } = {}) {
  history[replace ? "replaceState" : "pushState"](null, "", `#${id}`);
  // Neither of the two fires hashchange.
  flushSync(() => window.dispatchEvent(new HashChangeEvent("hashchange")));
}

/**
 * Scroll to an element id and move keyboard focus there, so screen readers follow. What folds opens. An element that
 * is not on display yet, such as a model behind its tab, counts as missing.
 */
export function scrollToId(id: string, animated = motionAllowed()) {
  const el = document.getElementById(id);
  if (!el?.getClientRects().length) return false;
  if (el instanceof HTMLDetailsElement) el.open = true;
  endOpening();
  glideTo(el, animated);
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
  return true;
}

export function isExternal(href: string) {
  return /^(https?:|mailto:|tel:)/.test(href) || href.endsWith(".pdf");
}

/**
 * The visual of a project travels from the link to the top of the project's page: for one page change it takes the name
 * that the page's own visual has. A page that already shows such a visual swaps the two by itself.
 */
function carryVisual(path: string) {
  const slug = path.match(/^\/work\/([\w-]+)$/)?.[1];
  if (!slug || document.querySelector(".viz-travel")) return;
  const seen = [...document.querySelectorAll<HTMLElement>(`[data-viz="${slug}"]`)].find((el) => {
    const { top, bottom } = el.getBoundingClientRect();
    return bottom > 0 && top < window.innerHeight;
  });
  seen?.style.setProperty("view-transition-name", "project-visual");
}

/**
 * Navigate inside the app, using the View Transitions API when it exists and motion is on. It reads the current path
 * when called, so links need no location hook. A new page's code loads first, so the page swaps in whole (and inside
 * the view transition) instead of suspending. After a change of page, Layout scrolls to the hash target.
 */
export function navigateTo(to: string) {
  const [rawPath, hash] = to.split("#");
  const current = window.location.pathname;
  const path = rawPath || current;
  if (path === current) {
    if (hash) {
      setHash(hash);
      scrollToId(hash);
    } else {
      glideTo(null, motionAllowed());
    }
    return;
  }
  const go = () => {
    navigate(hash ? `${path}#${hash}` : path);
    if (!hash) glideTo(null, false);
  };
  const swap = () => {
    carryVisual(path);
    withTransition(() => flushSync(go));
  };
  // If the code cannot load (offline, say), navigate anyway: the page suspends and retries.
  preloadRoute(path).then(swap, swap);
}

/** The path a link leads to inside the app, or null for links that leave it. */
const appPath = (href: string) => (isExternal(href) ? null : href.split("#")[0] || window.location.pathname);

type AppLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

/** A link that routes inside the app and falls back to a normal anchor for anything external. */
export const AppLink = forwardRef<HTMLAnchorElement, AppLinkProps>(function AppLink({ href, onClick, onPointerEnter, onFocus, target, ...rest }, ref) {
  const external = isExternal(href);
  // Start loading the next page's code when the pointer or keyboard focus reaches the link.
  const warm = () => {
    const path = appPath(href);
    if (path) preloadRoute(path).catch(() => {});
  };
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || external || target === "_blank") return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigateTo(href);
  };
  return (
    <a
      ref={ref}
      href={href}
      target={target ?? (external && !href.startsWith("mailto:") && !href.endsWith(".pdf") ? "_blank" : undefined)}
      rel={external && !href.startsWith("mailto:") ? "noopener noreferrer" : rest.rel}
      onClick={handle}
      onPointerEnter={(e) => {
        onPointerEnter?.(e);
        warm();
      }}
      onFocus={(e) => {
        onFocus?.(e);
        warm();
      }}
      {...rest}
    />
  );
});
