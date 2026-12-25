import type { Area, TextLink } from "./model";

/** The four fields of work, as the foot of every page names them. Their colors are in index.css. */
export const tracks: (TextLink & { area: Area })[] = [
  { area: "ai", label: "AI products", href: "/work#ai" },
  { area: "ml", label: "Machine learning", href: "/work#ml" },
  { area: "data", label: "Vehicles & data", href: "/work#data" },
  { area: "power", label: "Power electronics", href: "/work#power" },
];

/** The menu at the top of every page: the overview, then the pages. */
export const overview: TextLink = { label: "Overview", href: "/" };
/** Addresses pages had before, and where they are now. The server and the file export both lead on from them. */
export const moved: Record<string, string> = { "/resume": "/dossier", "/lab": "/research" };

export const menu: TextLink[] = [
  { label: "Work", href: "/work" },
  { label: "Lab & research", href: "/research" },
  { label: "Dossier", href: "/dossier" },
  { label: "Blogs", href: "/blogs" },
  { label: "About", href: "/about" },
];
