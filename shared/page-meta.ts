import type { PostHead, RoleStory, WorkStory } from "./content/model";
import { postHeads } from "./content/blogs";
import { person } from "./content/person";
import { roleBySlug, roles } from "./content/roles";
import { work, workBySlug } from "./content/work";
import { labEntries } from "./content/lab";
import { questions } from "./content/research";
import { inWords } from "./content/words";

/** Every page readers and search engines can reach. The sitemap, the prerender and the tests all use this list. */
export function publicPaths(): string[] {
  return ["/", "/work", ...work.map((w) => `/work/${w.slug}`), "/research", "/dossier", "/blogs", ...postHeads.map((p) => `/blogs/${p.slug}`), "/about", ...roles.map((r) => `/experience/${r.slug}`)];
}

/**
 * What a path is: its status, title, description and share image. The server writes these into the HTML it sends,
 * and the client updates the title, description and robots tag from the same function as the visitor navigates.
 */
export interface PageInfo {
  status: 200 | 404;
  title: string;
  description: string;
  /** The path without a trailing slash ("/" for the home page). */
  path: string;
  /** The Open Graph image, relative to the site root; empty for pages that are not meant to be shared. */
  image: string;
  noindex?: boolean;
  role?: RoleStory;
  project?: WorkStory;
  post?: PostHead;
}

/** Pages with one address, and the card each one shares. */
const single: Record<string, { title: string; description: string; card: string }> = {
  "/": { title: person.headline, description: person.description, card: "home" },
  "/work": {
    title: "Projects",
    description: `${inWords(work.length)} projects by Prarthana Doshi in AI agents and assistants, machine learning, connected-vehicle data and power electronics, each with its decisions and tests.`,
    card: "work",
  },
  "/research": {
    title: "Lab & research",
    description: `${inWords(labEntries.length)} live models to try, two IEEE ITSC 2025 papers and ${inWords(questions.length).toLowerCase()} open problems: agents that prove what they do, and machine learning for power electronics.`,
    card: "research",
  },
  "/blogs": {
    title: "Blogs",
    description: `${inWords(postHeads.length)} engineering notes by Prarthana Doshi on testing AI agents, search and confidence, vehicle data and power electronics, each with a live drawing.`,
    card: "blogs",
  },
  "/about": {
    title: "About",
    description: "Prarthana Doshi, between engineering and intelligent products: from power electronics and machine learning research to AI products, with verified certifications and leadership.",
    card: "about",
  },
  "/dossier": {
    title: "Dossier",
    description: `The résumé and academic CV of ${person.name}, ${person.headline}: experience, education and skills on one page, with three PDFs to download.`,
    card: "dossier",
  },
};

/** The share cards tests/og.py renders, one per file in client/public/og. */
export const shareCards = (): string[] => [...Object.values(single).map((p) => p.card), ...work.map((w) => w.slug), ...roles.map((r) => r.slug), ...postHeads.map((p) => p.slug)];

export function pageInfo(pathname: string): PageInfo {
  const path = pathname.replace(/\/+$/, "") || "/";

  const page = single[path];
  if (page) {
    const title = path === "/" ? `${person.name} | ${page.title}` : `${page.title} | ${person.name}`;
    return { status: 200, title, description: page.description, path, image: `/og/${page.card}.png` };
  }

  const role = roleBySlug(path.match(/^\/experience\/([a-z0-9-]+)$/)?.[1] ?? "");
  if (role) {
    const title = `${role.titleShort ?? role.title}, ${role.orgShort} | ${person.name}`;
    return { status: 200, title, description: role.description, path, image: `/og/${role.slug}.png`, role };
  }

  const project = workBySlug(path.match(/^\/work\/([a-z0-9-]+)$/)?.[1] ?? "");
  if (project) {
    return { status: 200, title: `${project.title} | ${person.name}`, description: project.description, path, image: `/og/${project.slug}.png`, project };
  }

  const post = postHeads.find((p) => path === `/blogs/${p.slug}`);
  if (post) {
    return { status: 200, title: `${post.title} | ${person.name}`, description: post.description, path, image: `/og/${post.slug}.png`, post };
  }

  if (/^\/og\/[a-z0-9-]+$/.test(path)) {
    return { status: 200, title: person.name, description: person.description, path, image: "", noindex: true };
  }

  const description = "This page does not exist. Everything on the site is reachable from the home page.";
  return { status: 404, title: `Page not found | ${person.name}`, description, path, image: "/og/home.png", noindex: true };
}
