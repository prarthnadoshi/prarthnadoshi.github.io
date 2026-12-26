/**
 * Style audit for the site's copy. Content in shared/content and UI copy in client/src and shared/page-meta.ts must pass the hard rules: no dashes,
 * banned words, emoji, exclamation marks, three dots, arrows or placeholders; no day-level dates, version strings,
 * internal codes, numbers with four or more significant figures (outside technical notes), hedges, generic link
 * text or British spellings; and every word known to the en-US dictionary or the project word list
 * (scripts/cspell-words.txt). Exceptions live in the "allow" list of scripts/style-rules.json, each with a reason.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { spellCheckDocument } from "cspell-lib";
import type { PostText } from "../shared/content/model.ts";
import { posts } from "../shared/content/posts/index.ts";
import { contentRoot, isProse, stringLists, walkStrings } from "./lib/walk.ts";
import { appendixFFails, dashRe, emojiRe, isGenericLinkText, layerOf, proseFails, proseWarns, rules } from "./lib/rules.ts";
import { uiCopy } from "./lib/ui-strings.ts";
import { repoRoot } from "./lib/build-dir.ts";

const fails: string[] = [];
const warns: string[] = [];
const root = contentRoot();

/** Strings to spell-check, with where they came from. */
const spellQueue: { where: string; text: string }[] = [];

for (const hit of walkStrings(root)) {
  if (!isProse(hit)) {
    if (emojiRe.test(hit.text)) fails.push(`${hit.path}: emoji`);
    continue;
  }
  const layer = layerOf(hit.path, hit.key);
  // Author lists are full of initials.
  for (const f of proseFails(hit.text, layer.citation)) fails.push(`${hit.path}: ${f}`);
  for (const f of appendixFFails(hit.text, layer)) fails.push(`${hit.path}: ${f}`);
  for (const w of proseWarns(hit.text)) warns.push(`${hit.path}: ${w}`);
  if (hit.key === "label" && isGenericLinkText(hit.text)) fails.push(`${hit.path}: generic link text "${hit.text}"`);
  if (!layer.citation) spellQueue.push({ where: hit.path, text: hit.text });
}

for (const arr of stringLists(root)) {
  const firsts = arr.texts.map((t) => t.trim().split(/\s+/)[0]?.toLowerCase() ?? "");
  for (let i = 2; i < firsts.length; i++) {
    if (firsts[i] && firsts[i] === firsts[i - 1] && firsts[i] === firsts[i - 2]) warns.push(`${arr.path}: three items in a row open with "${firsts[i]}"`);
  }
}

const wordsOf = (t: PostText): string[] => (typeof t === "string" ? [t] : "formula" in t ? [] : ("steps" in t ? t.steps : t.points).flatMap((x) => [x.name ?? "", x.text]));

// The reading time of a post, at 265 words a minute and without its sources. Formulas and drawings may add a minute.
for (const p of posts) {
  const text = [p.title, p.summary, ...p.parts.flatMap((x) => [x.title, ...x.text.flatMap(wordsOf)]), p.check?.title ?? "", ...(p.check?.rows ?? []).flatMap((r) => [r.name ?? "", r.text]), ...p.mine.text].join(" ");
  const words = text.replace(/\[\d+\]/g, "").split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 265));
  if (process.argv.includes("--words")) console.log(`${p.slug}: ${words} words`);
  if (Math.abs(minutes - p.minutes) > 1) fails.push(`posts.${p.slug}: says ${p.minutes} min, but ${words} words take ${minutes}`);
}

// UI copy in components, pages and page metadata.
for (const u of uiCopy()) {
  const where = `${u.file}:${u.line}`;
  for (const f of proseFails(u.value)) fails.push(`${where}: ${f}`);
  for (const f of appendixFFails(u.value, { l3: false, citation: false })) fails.push(`${where}: ${f}`);
  if (u.kind === "jsx-text" && isGenericLinkText(u.value)) warns.push(`${where}: "${u.value}" is generic if it is a whole link name`);
  spellQueue.push({ where, text: u.value });
}

// Dash characters and emoji anywhere in the client source, including CSS and index.html.
function* files(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (statSync(p).isDirectory()) yield* files(p);
    else if (/\.(tsx?|css|html)$/.test(name)) yield p;
  }
}
const uiFiles = [...files(path.join(repoRoot, "client", "src")), path.join(repoRoot, "client", "index.html")];
for (const f of uiFiles) {
  const lines = readFileSync(f, "utf8").split(/\r?\n/);
  lines.forEach((line, i) => {
    const rel = path.relative(repoRoot, f).replace(/\\/g, "/");
    if (dashRe.test(line)) fails.push(`${rel}:${i + 1}: em or en dash`);
    if (emojiRe.test(line)) fails.push(`${rel}:${i + 1}: emoji`);
  });
}

// American English spelling: cspell's en-US dictionary plus the project word list.
const wordsFile = path.join(repoRoot, "scripts", "cspell-words.txt");
const projectWords = readFileSync(wordsFile, "utf8")
  .split(/\r?\n/)
  .map((l) => l.replace(/#.*$/, "").trim())
  .filter(Boolean);
const allowedSpellings = new Set(rules.allow.filter((a) => a.rule === "spelling").map((a) => a.text));
const doc = spellQueue.map((s) => s.text.replace(/\s+/g, " ")).join("\n");
const starts: number[] = [];
let offset = 0;
for (const s of spellQueue) {
  starts.push(offset);
  offset += s.text.replace(/\s+/g, " ").length + 1;
}
const result = await spellCheckDocument(
  { uri: "file:///site-copy.txt", text: doc, languageId: "plaintext", locale: "en-US" },
  { generateSuggestions: false, noConfigSearch: true },
  { language: "en-US", words: projectWords, ignoreRegExpList: ["Urls", "Email"] },
);
const unknown = new Map<string, string[]>();
const projectSet = new Set(projectWords.map((w) => w.toLowerCase()));
for (const issue of result.issues) {
  if (allowedSpellings.has(issue.text)) continue;
  // A possessive of a listed word ("Cognisun’s") is spelled correctly when its base is.
  const base = issue.text.replace(/['’]s$/, "");
  if (base !== issue.text && projectSet.has(base.toLowerCase())) continue;
  let i = starts.length - 1;
  while (i > 0 && starts[i] > issue.offset) i--;
  const list = unknown.get(issue.text) ?? [];
  if (list.length < 3) list.push(spellQueue[i].where);
  unknown.set(issue.text, list);
}
for (const [word, wheres] of unknown) fails.push(`spelling: "${word}" is not en-US or in scripts/cspell-words.txt (${wheres.join(", ")})`);

for (const w of warns) console.log(`warn  ${w}`);
for (const f of fails) console.log(`FAIL  ${f}`);
console.log(`\naudit:content: ${fails.length} failures (${unknown.size} unknown words), ${warns.length} warnings to review.`);
process.exit(fails.length ? 1 : 0);
