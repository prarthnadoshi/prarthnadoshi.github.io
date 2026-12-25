import type { TextLink } from "./model";
import { tracks } from "./menu";
import { documents, person } from "./person";

/** Written out, so that the foot of a page does not load the text of every project. The content audit compares it with the list. */
export const projectCount = 17;

/** The foot of every page. The links under "Files" leave the site and open beside it. */
export const footer: { groups: { title: string; links: TextLink[]; leaves?: boolean }[] } = {
  groups: [
    {
      title: "Tracks",
      links: tracks,
    },
    {
      title: "Site",
      links: [
        { label: `All ${projectCount} projects`, href: "/work" },
        { label: "Research", href: "/research#research" },
        { label: "Lab", href: "/research" },
        { label: "About", href: "/about" },
        { label: "Résumé", href: "/dossier" },
      ],
    },
    {
      title: "Files",
      leaves: true,
      links: [
        ...person.links,
        { label: documents.resume.short, href: documents.resume.href },
        { label: "Power résumé (PDF)", href: documents.power.href },
        { label: documents.cv.short, href: documents.cv.href },
      ],
    },
  ],
};
