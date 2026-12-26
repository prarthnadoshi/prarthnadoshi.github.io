import { blogs, postHeads } from "../shared/content/blogs";
import { areaNames, type Area } from "../shared/content/model";
import { labEntries } from "../shared/content/lab";
import { papers } from "../shared/content/papers";
import { documents, person } from "../shared/content/person";
import { questions } from "../shared/content/research";
import { roleDates, roles } from "../shared/content/roles";
import { work } from "../shared/content/work";
import { publicPaths } from "../shared/page-meta";

export function sitemapXml(base: string) {
  const urls = publicPaths().map((p) => `  <url><loc>${base}${p}</loc></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function robotsTxt(base: string) {
  return `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`;
}

/** A plain-text map of the site for language models (llmstxt.org), built from the same content as the pages. */
export function llmsTxt(base: string) {
  const section = (title: string, lines: string[]) => ["", `## ${title}`, "", ...lines];
  return [
    `# ${person.name}`,
    "",
    `> ${person.headline}. ${person.line}`,
    "",
    `Based in ${person.location}. Contact: ${base}/#contact`,
    ...(Object.keys(areaNames) as Area[]).flatMap((area) =>
      section(
        `Projects: ${areaNames[area]}`,
        work.filter((w) => w.area === area).map((w) => `- [${w.title}](${base}/work/${w.slug}): ${w.result}`),
      ),
    ),
    ...section("Papers", papers.map((p) => `- [${p.title}](https://doi.org/${p.doi}): ${p.venueShort}. ${p.finding} Contribution: ${p.mine}`)),
    ...section("Research questions", questions.map((q) => `- ${q.question} ${q.text}`)),
    ...section(blogs.title, postHeads.map((p) => `- [${p.title}](${base}/blogs/${p.slug}): ${p.summary}`)),
    ...section("Experience", roles.map((r) => `- [${r.title}, ${r.org}](${base}/experience/${r.slug}): ${roleDates(r)}. ${r.brief[0]}`)),
    ...section("Live models", labEntries.map((e) => `- [${e.title}](${base}/research#${e.id}): ${e.text[0]}`)),
    ...section("Documents and profiles", [...Object.values(documents).map((d) => `- [${d.label}](${base}${d.href}): ${d.note}.`), ...person.links.map((l) => `- [${l.label}](${l.href})`)]),
    "",
  ].join("\n");
}
