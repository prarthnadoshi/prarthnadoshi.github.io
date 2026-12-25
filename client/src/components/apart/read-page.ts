import { valueNames } from "@shared/content/apart";
import { patterns, type Pattern } from "@shared/lab/site";

export interface Reading {
  headings: string[];
  links: number;
  buttons: number;
  files: Pattern[];
  fileCount: number;
  size: number;
  /** Servers other than this one that the page asked for something. */
  elsewhere: number;
  addresses: Pattern[];
  addressCount: number;
}

const local = (url: string) => new URL(url, location.href).origin === location.origin;
const pathOf = (url: string) => new URL(url, location.href).pathname;

/** What the browser knows about the page in front of the visitor: its parts, the files it fetched and where it links to. */
export function readPage(page: HTMLElement): Reading {
  const seen = <T extends Element>(css: string) => [...page.querySelectorAll<T>(css)].filter((el) => !el.closest("[inert], [aria-hidden=true], [hidden]"));
  const links = seen<HTMLAnchorElement>("a[href]").filter((a) => /^https?:/.test(a.href));
  const loaded = [...performance.getEntriesByType("navigation"), ...performance.getEntriesByType("resource")] as PerformanceResourceTiming[];
  const paths = [...new Set(links.filter((a) => local(a.href)).map((a) => pathOf(a.href)))];
  const files = loaded.filter((e) => local(e.name));
  return {
    headings: seen("main :is(h1, h2)").map((h) => h.textContent!.trim()),
    links: links.length,
    buttons: seen("button, input, summary").length,
    files: patterns(files.map((e) => pathOf(e.name)), valueNames),
    fileCount: files.length,
    size: files.reduce((sum, e) => sum + (e.encodedBodySize || 0), 0),
    elsewhere: new Set(loaded.filter((e) => !local(e.name)).map((e) => new URL(e.name).origin)).size,
    addresses: patterns(paths, valueNames),
    addressCount: paths.length,
  };
}
