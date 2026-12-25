/**
 * Link check. Reads every link in the built pages (run "npm run build" first) and in the content: internal links must
 * lead to a public page and an id on it, or to a file; external links are fetched with a browser user agent.
 * Run: npm run audit:links, or with --offline to skip the external ones.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { publicPaths } from "../shared/page-meta.ts";
import { contentRoot, walkStrings } from "./lib/walk.ts";
import { buildDir, repoRoot } from "./lib/build-dir.ts";

const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
const TIMEOUT = 20_000;
const AT_ONCE = 12;

/** Each public page's HTML as it ships. */
const pages = new Map(
  publicPaths().map((p) => {
    const file = path.join(repoRoot, "dist", "pages", `${p === "/" ? "index" : p.slice(1)}.html`);
    if (!existsSync(file)) throw new Error(`${file} is missing; run "npm run build" first.`);
    return [p, readFileSync(file, "utf8")];
  }),
);

/** Every link and where it was first seen. */
const links = new Map<string, string>();
const add = (href: string, from: string) => links.has(href) || links.set(href, from);
for (const [page, html] of pages) for (const m of html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)) add(m[1].replace(/&amp;/g, "&").replace(/^#/, `${page}#`), page);
for (const h of walkStrings(contentRoot())) if (h.key === "href" && !h.text.startsWith("#")) add(h.text, h.path);

function internalProblem(href: string): string | null {
  const [route, hash] = href.split("#");
  const html = pages.get(route || "/");
  if (!html) return existsSync(path.join(repoRoot, "client", "public", decodeURIComponent(route))) ? null : "no such page or file";
  return !hash || html.includes(`id="${hash}"`) ? null : `no id "${hash}" on that page`;
}

/** Sites that answer scripts with a refusal, whatever the page. */
const BLOCKERS = /(^|\.)(ieeexplore\.ieee\.org|linkedin\.com|doi\.org|rosap\.ntl\.bts\.gov|eur-lex\.europa\.eu)$/;
const REFUSED = new Set<number | string>([202, 403, 418, 429, 999, "timeout"]);
type Result = { url: string; from: string; status: number | string; verdict: "ok" | "not verifiable by script" | "broken" };

async function check(url: string, from: string): Promise<Result> {
  let status: number | string;
  let host = new URL(url).hostname;
  let blocked = BLOCKERS.test(host);
  try {
    const res = await fetch(url, { redirect: "follow", headers: { "User-Agent": UA, Accept: "text/html,application/pdf,*/*" }, signal: AbortSignal.timeout(TIMEOUT) });
    status = res.status;
    host = new URL(res.url || url).hostname;
    blocked ||= BLOCKERS.test(host);
    await res.body?.cancel();
  } catch (e) {
    status = (e as Error).name === "TimeoutError" ? "timeout" : (e as Error).message;
  }
  if (typeof status === "number" && status >= 200 && status < 400 && status !== 202) return { url, from, status, verdict: "ok" };
  return { url, from, status, verdict: blocked && REFUSED.has(status) ? "not verifiable by script" : "broken" };
}

const fails: string[] = [];
const external: [string, string][] = [];
for (const [href, from] of links) {
  if (/^https?:\/\//.test(href)) external.push([href, from]);
  else if (!href.startsWith("mailto:")) {
    const problem = internalProblem(href);
    if (problem) fails.push(`${from}: ${href}: ${problem}`);
  }
}

const offline = process.argv.includes("--offline");
const results: Result[] = [];
if (!offline) {
  for (let i = 0; i < external.length; i += AT_ONCE) results.push(...(await Promise.all(external.slice(i, i + AT_ONCE).map(([url, from]) => check(url, from)))));
  for (const r of results) {
    console.log(`${r.verdict.padEnd(26)} ${String(r.status).padEnd(8)} ${r.url}`);
    if (r.verdict === "broken") fails.push(`${r.from}: ${r.url}: ${r.status}`);
  }
  if (existsSync(buildDir)) {
    mkdirSync(path.join(buildDir, "audits"), { recursive: true });
    writeFileSync(path.join(buildDir, "audits", "links.json"), JSON.stringify({ checkedAt: new Date().toISOString(), internal: links.size - external.length, results }, null, 2));
  }
}
fails.forEach((f) => console.log(`FAIL  ${f}`));
console.log(`\naudit:links: ${links.size} links on ${pages.size} pages (${external.length} external${offline ? ", not fetched" : ""}), ${fails.length} failures.`);
process.exit(fails.length ? 1 : 0);
