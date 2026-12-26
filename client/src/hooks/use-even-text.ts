import { useEffect } from "react";

/** How wide a space may get, in parts of the letter size. One that is not stretched has 0.2. */
const widest = 0.9;
/** How far letters may move apart or together to close a gap, in parts of their size. Nobody sees it. */
const nudges = [-0.004, 0.004, -0.008, 0.008, -0.012, 0.012];

function isLoose(texts: Text[], letters: number) {
  const space = document.createRange();
  for (const text of texts)
    for (let i = text.data.indexOf(" "); i >= 0; i = text.data.indexOf(" ", i + 1)) {
      space.setStart(text, i);
      space.setEnd(text, i + 1);
      if (space.getBoundingClientRect().width > widest * letters) return true;
    }
  return false;
}

/** Closes the gaps of a paragraph with other line ends, which it finds a hair tighter or wider. It keeps its height. */
function closes(box: HTMLElement, texts: Text[], letters: number) {
  const height = box.clientHeight;
  box.style.transition = "none";
  const found = nudges.some((nudge) => {
    box.style.letterSpacing = `${nudge}em`;
    return box.clientHeight === height && !isLoose(texts, letters);
  });
  if (!found) box.style.letterSpacing = "";
  box.style.transition = "";
  return found;
}

/** The cards that stand in one row with the one a paragraph is in, that one included. A point of a list is in none. */
function besides(box: HTMLElement) {
  for (let item: Element = box; item.id !== "page"; item = item.parentElement!) {
    const { display, gridTemplateColumns } = getComputedStyle(item.parentElement!);
    if (display === "grid" && gridTemplateColumns.split(" ").length > 2) {
      const { top } = item.getBoundingClientRect();
      return [...item.parentElement!.children].filter((other) => Math.abs(other.getBoundingClientRect().top - top) < 2);
    }
    if (item.parentElement!.matches("ul, ol")) break;
  }
  return [];
}

/**
 * Text that fills its lines (index.css) shows holes where a line holds few or long words. Where no other line ends close
 * them, a paragraph starts at the left instead, and with it the ones in the cards beside it.
 */
export function useEvenText(path: string) {
  useEffect(() => {
    const main = document.getElementById("main");
    if (!main) return;
    const measured = new WeakMap<Element, number>();
    let later = 0;
    const look = () => {
      const boxes = new Map<HTMLElement, Text[]>();
      const texts = document.createTreeWalker(document.getElementById("page")!, NodeFilter.SHOW_TEXT);
      for (let text = texts.nextNode() as Text | null; text; text = texts.nextNode() as Text | null) {
        const box = text.data.includes(" ") && text.parentElement!.closest<HTMLElement>("p, li, dd");
        if (box) boxes.set(box, [...(boxes.get(box) ?? []), text]);
      }
      // Sections the browser has not laid out yet (lib/opening.ts) wait until it has.
      const fresh = [...boxes].filter(([box]) => box.checkVisibility?.({ contentVisibilityAuto: true }) && measured.get(box) !== box.clientWidth);
      for (const [box] of fresh) {
        box.removeAttribute("data-loose");
        box.style.letterSpacing = "";
      }
      const loose = fresh
        .filter(([box, inside]) => {
          const { textAlign, fontSize } = getComputedStyle(box);
          measured.set(box, box.clientWidth);
          return textAlign === "justify" && isLoose(inside, parseFloat(fontSize));
        })
        .filter(([box, inside]) => !closes(box, inside, parseFloat(getComputedStyle(box).fontSize)));
      const rows = new Set(loose.flatMap(([box]) => besides(box)));
      for (const [box] of [...loose, ...fresh.filter(([box]) => [...rows].some((item) => item.contains(box)))]) {
        box.setAttribute("data-loose", "");
        box.style.letterSpacing = "";
      }
      if (document.documentElement.hasAttribute("data-opening")) wait();
    };
    const wait = () => {
      clearTimeout(later);
      later = window.setTimeout(look, 150);
    };
    // The page grows when a part of it opens or loads, and gets another width with the window.
    const size = new ResizeObserver(wait);
    void document.fonts.ready.then(() => {
      look();
      size.observe(main);
    });
    return () => {
      size.disconnect();
      clearTimeout(later);
    };
  }, [path]);
}
