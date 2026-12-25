import { about } from "../shared/content/about";
import { education } from "../shared/content/education";
import { areaNames, type Paper } from "../shared/content/model";
import { papers } from "../shared/content/papers";
import { person } from "../shared/content/person";
import { pageInfo, type PageInfo } from "../shared/page-meta";

export type PageMeta = Omit<PageInfo, "role" | "project" | "post"> & { jsonLd: object[] };

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const context = "https://schema.org";

const personLd = (base: string) => ({
  "@context": context,
  "@type": "Person",
  "@id": `${base}/#person`,
  name: person.name,
  jobTitle: person.headline,
  description: person.line,
  url: `${base}/`,
  image: `${base}/images/portrait-640.jpg`,
  email: `mailto:${person.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Ahmedabad", addressRegion: "Gujarat", addressCountry: "IN" },
  worksFor: [
    { "@type": "Organization", name: "MindSyncX Labs" },
    { "@type": "Organization", name: "Cognisun Inc." },
  ],
  alumniOf: education.map((e) => ({ "@type": "CollegeOrUniversity", name: e.school })),
  hasCredential: about.certificates.items.map((c) => ({ "@type": "EducationalOccupationalCredential", name: c.label, url: c.href })),
  sameAs: person.links.map((l) => l.href),
  knowsAbout: person.knowsAbout,
});

const paperLd = (p: Paper, base: string) => ({
  "@context": context,
  "@type": "ScholarlyArticle",
  "@id": `https://doi.org/${p.doi}`,
  headline: p.title,
  abstract: p.finding,
  author: p.authors.map((name, i) => (i === p.selfIndex ? { "@id": `${base}/#person`, "@type": "Person", name } : { "@type": "Person", name })),
  datePublished: `${p.year}`,
  isPartOf: { "@type": "PublicationEvent", name: p.venue, location: p.location },
  sameAs: p.links.map((l) => l.href),
  identifier: { "@type": "PropertyValue", propertyID: "DOI", value: p.doi },
});

/** The trail of pages above a page, the page itself last. */
const crumbs = (base: string, ...items: [name: string, path: string][]) => ({
  "@context": context,
  "@type": "BreadcrumbList",
  itemListElement: [["Home", "/"] as [string, string], ...items].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${base}${path}` })),
});

/** The status, title, description, share image and structured data for a path. */
export function metaFor(pathname: string, base: string): PageMeta {
  const { role, project, post, ...info } = pageInfo(pathname);
  return { ...info, image: info.image && `${base}${info.image}`, jsonLd: info.status === 200 ? jsonLdFor(info.path, base, { role, project, post }) : [] };
}

function jsonLdFor(path: string, base: string, { role, project, post }: Pick<PageInfo, "role" | "project" | "post">): object[] {
  if (role) return [crumbs(base, ["Dossier", "/dossier"], [role.orgShort, path])];
  if (project) {
    return [
      {
        "@context": context,
        "@type": "CreativeWork",
        name: project.title,
        description: project.description,
        about: areaNames[project.area],
        keywords: [...project.topics, ...project.tools].join(", "),
        creator: { "@type": "Person", "@id": `${base}/#person`, name: person.name },
        url: `${base}${path}`,
      },
      crumbs(base, ["Projects", "/work"], [project.title, path]),
    ];
  }
  if (post) {
    return [
      {
        "@context": context,
        "@type": "BlogPosting",
        headline: post.title,
        description: post.description,
        articleSection: post.field,
        image: `${base}/og/${post.slug}.png`,
        inLanguage: "en-US",
        timeRequired: `PT${post.minutes}M`,
        author: { "@type": "Person", "@id": `${base}/#person`, name: person.name, url: `${base}/` },
        mainEntityOfPage: `${base}${path}`,
      },
      crumbs(base, ["Blogs", "/blogs"], [post.title, path]),
    ];
  }
  switch (path) {
    case "/":
      return [personLd(base), { "@context": context, "@type": "ProfilePage", url: `${base}/`, mainEntity: { "@id": `${base}/#person` } }];
    case "/work":
      return [crumbs(base, ["Projects", path])];
    case "/research":
      return [...papers.map((p) => paperLd(p, base)), crumbs(base, ["Lab & research", path])];
    case "/blogs":
      return [crumbs(base, ["Blogs", path])];
    case "/about":
      return [personLd(base), crumbs(base, ["About", path])];
    case "/dossier":
      return [personLd(base), crumbs(base, ["Dossier", path])];
    default:
      return [];
  }
}

/** The tags injected at the <!--app-head--> marker in index.html. */
export function headTags(meta: PageMeta, base: string) {
  const url = `${base}${meta.path}`;
  const tags = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
    meta.noindex ? `<meta name="robots" content="noindex" />` : `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="${/^\/(work|blogs)\//.test(meta.path) ? "article" : "profile"}" />`,
    `<meta property="og:site_name" content="${esc(person.name)}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
  ];
  // Pages kept out of search (404s, the share-card renderer) get no canonical or og:url, so a requested path is
  // never echoed back as the page's address.
  if (!meta.noindex) tags.push(`<meta property="og:url" content="${esc(url)}" />`);
  if (meta.image) {
    tags.push(
      `<meta property="og:image" content="${esc(meta.image)}" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:image" content="${esc(meta.image)}" />`,
    );
  }
  tags.push(`<meta name="twitter:title" content="${esc(meta.title)}" />`, `<meta name="twitter:description" content="${esc(meta.description)}" />`);
  for (const ld of meta.jsonLd) {
    tags.push(`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>`);
  }
  return tags.join("\n    ");
}
