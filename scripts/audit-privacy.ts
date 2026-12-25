/**
 * Privacy audit. The patterns are private, so they live in
 * ../_portfolio_build/privacy-denylist.json and never in this repository.
 * Group 1 fails everywhere in scope. Group 2 fails in our own files and warns in dist/.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { documents } from "../shared/content/person.ts";
import { readBuildJson, repoRoot } from "./lib/build-dir.ts";

type Entry = { group: 1 | 2; pattern: string; flags?: string; note: string; onlyIn?: string[] };
type Denylist = { patterns: Entry[]; allow: { text: string; reason: string }[] };
const deny = readBuildJson<Denylist>("privacy-denylist.json", "audit:privacy");
if (!deny) process.exit(0);

const compiled = deny.patterns.map((e) => ({ ...e, re: new RegExp(e.pattern, `${e.flags ?? ""}g`) }));
const allow = deny.allow.map((a) => a.text);
const TEXT = /\.(tsx?|jsx?|mjs|css|html|json|md|txt|xml|svg|webmanifest|cmd)$/i;

function* files(dir: string): Generator<string> {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".git" || name.endsWith(".local.json")) continue;
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) yield* files(p);
    else if (TEXT.test(name)) yield p;
  }
}

/** Without embedded files, and without the outlines of drawings, whose numbers look like addresses. */
const clean = (s: string) => s.replace(/data:[^"')\s]+/g, " ").replace(/\sd="[MLHVCSQTAZ\d\s,.e+-]*"/gi, " ").replace(/[A-Za-z0-9+/=]{200,}/g, " ");

const fails: string[] = [];
const warns: string[] = [];

function scan(label: string, text: string, distMode: boolean) {
  const body = clean(text);
  for (const e of compiled) {
    if (e.onlyIn?.some((prefix) => label.startsWith(prefix))) continue;
    e.re.lastIndex = 0;
    for (const m of body.matchAll(e.re)) {
      const hit = m[0];
      if (allow.some((a) => a === hit || a.includes(hit))) continue;
      const at = body.slice(0, m.index).split(/\n/).length;
      const msg = `${label}:${at}: ${e.note} ("${hit.slice(0, 40)}")`;
      if (e.group === 2 && distMode) warns.push(msg);
      else fails.push(msg);
    }
  }
}

const scopes = [
  path.join(repoRoot, "shared"),
  path.join(repoRoot, "client", "src"),
  path.join(repoRoot, "client", "public"),
  path.join(repoRoot, "server"),
  path.join(repoRoot, "scripts"),
  path.join(repoRoot, "tests"),
];
const singles = ["client/index.html", "README.md", "TESTING.md", "start-portfolio.cmd", "package.json"].map((f) => path.join(repoRoot, f));

for (const dir of scopes) for (const f of files(dir)) {
  if (f.endsWith("style-rules.json")) continue;
  scan(path.relative(repoRoot, f).replace(/\\/g, "/"), readFileSync(f, "utf8"), false);
}
for (const f of singles) if (existsSync(f)) scan(path.relative(repoRoot, f).replace(/\\/g, "/"), readFileSync(f, "utf8"), false);
for (const f of files(path.join(repoRoot, "dist"))) scan(path.relative(repoRoot, f).replace(/\\/g, "/"), readFileSync(f, "utf8"), true);

// The documents people download. PyMuPDF prints UTF-8 whatever the console's own encoding is.
const readPdf = "import sys,fitz;sys.stdout.reconfigure(encoding='utf-8');print('\\n'.join(p.get_text() for p in fitz.open(sys.argv[1])))";
for (const { href } of Object.values(documents)) {
  try {
    scan(href.slice(1), execFileSync("python", ["-c", readPdf, path.join(repoRoot, "client", "public", href)], { encoding: "utf8" }), false);
  } catch {
    fails.push(`${href}: could not read its text (pip install pymupdf)`);
  }
}

warns.forEach((w) => console.log(`warn  ${w}`));
fails.forEach((f) => console.log(`FAIL  ${f}`));
console.log(`\naudit:privacy: ${fails.length} failures, ${warns.length} warnings to review by hand.`);
process.exit(fails.length ? 1 : 0);
