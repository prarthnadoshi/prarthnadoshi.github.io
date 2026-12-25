/**
 * Writes the finished site as plain files, for a host that only hands out files (GitHub Pages): every page with its
 * title, description and structured data filled in, which server/ otherwise does per request, and everything in
 * dist/public.
 *
 * Runs after `npm run build`, with the address the site will have:
 *   SITE_URL=https://example.org npm run export
 * and writes dist/site.
 */
import fs from "fs";
import path from "path";
import { headTags, metaFor } from "../server/meta";
import { llmsTxt, robotsTxt, sitemapXml } from "../server/seo";
import { moved } from "../shared/content/menu";
import { publicPaths } from "../shared/page-meta";

const base = (process.env.SITE_URL ?? "").replace(/\/+$/, "");
if (!/^https?:\/\/[a-z0-9.-]+(:\d+)?$/.test(base)) throw new Error("Set SITE_URL to the address of the site, for example https://example.org.");

const dist = path.resolve(import.meta.dirname, "..", "dist");
const built = path.join(dist, "public");
const out = path.join(dist, "site");
const write = (name: string, text: string) => {
  const file = path.join(out, name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
};

// The Brotli copies and the empty page template are for our own server.
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(built, out, { recursive: true, filter: (from) => !from.endsWith(".br") && from !== path.join(built, "index.html") });

/** A page that leads on to another address. The script takes along the part of the page that a link names (/lab#buck). */
const leadOn = (to: string) => `<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <meta charset="UTF-8" />\n    <title>${to.slice(1)}</title>\n    <link rel="canonical" href="${base}${to}" />\n    <script>location.replace("${to}" + location.search + location.hash)</script>\n    <noscript><meta http-equiv="refresh" content="0; url=${to}" /></noscript>\n  </head>\n  <body><a href="${to}">Go to the page</a></body>\n</html>\n`;

// A file host sends no headers of ours, so the policy stands in the page itself. There frame-ancestors has no effect.
const policy = fs.readFileSync(path.join(dist, "csp.txt"), "utf-8").trim().replace(/;?\s*frame-ancestors[^;]*/, "");

for (const page of [...publicPaths(), "/404"]) {
  const name = page === "/" ? "index" : page.slice(1);
  const head = `<meta http-equiv="Content-Security-Policy" content="${policy}" />\n    ${headTags(metaFor(page, base), base)}`;
  write(`${name}.html`, fs.readFileSync(path.join(dist, "pages", `${name}.html`), "utf-8").replace("<!--app-head-->", () => head));
  // One address per page: "/about/" leads to "/about".
  if (page !== "/" && page !== "/404") {
    write(`${name}/index.html`, leadOn(page));
  }
}
for (const [from, to] of Object.entries(moved)) {
  write(`${from.slice(1)}.html`, leadOn(to));
  write(`${from.slice(1)}/index.html`, leadOn(to));
}
write("sitemap.xml", sitemapXml(base));
write("robots.txt", robotsTxt(base));
write("llms.txt", llmsTxt(base));
write(".nojekyll", "");
console.log(`Wrote ${publicPaths().length + 1} pages for ${base} into ${path.relative(process.cwd(), out)}`);
