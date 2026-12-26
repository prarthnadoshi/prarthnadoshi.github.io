import type { TextLink } from "./model";
import { documents } from "./person";

/** The menu at the top of every page: the overview, then the pages. */
export const overview: TextLink = { label: "Overview", href: "/" };
/** Addresses pages had before, and where they are now. The server and the file export both lead on from them. */
export const moved: Record<string, string> = { "/resume": "/dossier", "/lab": "/research", "/work/rea": "/work/actionbridge", "/work/om365-hrms": "/work/om365" };

export const menu: TextLink[] = [
  { label: "Work", href: "/work" },
  { label: "Lab & research", href: "/research" },
  { label: "Dossier", href: "/dossier" },
  { label: "Blogs", href: "/blogs" },
  { label: "About", href: "/about" },
];

/** The foot of every page, for the three kinds of reader. The menu stays in sight, so its pages are not repeated here. */
export const foot: { name: string; links: TextLink[] }[] = [
  {
    name: "Key projects",
    links: [
      { label: "ActionBridge", href: "/work/actionbridge" },
      { label: "SyncX", href: "/work/mindsyncx-platform" },
      { label: "HAigenie", href: "/work/hand-hygiene-vision" },
    ],
  },
  {
    name: "Research",
    links: [
      { label: "Published papers", href: "/research#papers" },
      { label: "Research questions", href: "/research#questions" },
      { label: "Interactive lab", href: "/research" },
    ],
  },
  {
    name: "Documents",
    links: [
      { label: "AI/ML résumé", href: documents.resume.href },
      { label: "Power résumé", href: documents.power.href },
      { label: "Academic CV", href: documents.cv.href },
    ],
  },
];
